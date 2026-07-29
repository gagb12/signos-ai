import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@signos/auth';
import { prisma } from '@signos/database';
import twilio from 'twilio';

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, message, location } = await req.json();

    // Get emergency contacts
    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: session.user.id },
    });

    if (contacts.length === 0) {
      return NextResponse.json(
        { error: 'No emergency contacts configured' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    // Create emergency message
    const emergencyMessage = `🚨 EMERGENCIA - ${type.toUpperCase()}
    
De: ${user?.name || 'Usuario SignOS'}
${message ? `\nMensaje: ${message}` : ''}
${location ? `\nUbicación: https://www.google.com/maps?q=${location.latitude},${location.longitude}` : ''}

Este es un mensaje automático de SignOS AI.`;

    // Send SMS to all contacts
    const promises = contacts.map(async (contact) => {
      try {
        await twilioClient.messages.create({
          body: emergencyMessage,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: contact.phone,
        });
        
        return { contact: contact.name, status: 'sent' };
      } catch (error) {
        console.error(`Error sending to ${contact.name}:`, error);
        return { contact: contact.name, status: 'failed' };
      }
    });

    const results = await Promise.all(promises);

    // Log emergency
    await prisma.activityLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE',
        resource: 'emergency',
        metadata: {
          type,
          message,
          location,
          contactsNotified: results,
        },
      },
    });

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error: any) {
    console.error('Emergency trigger error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}