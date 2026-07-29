# Si estás en la carpeta signos-ai/

# Mover archivos de apps/web a raíz
mv apps/web/app ./
mv apps/web/components ./
mv apps/web/public ./
mv apps/web/next.config.js ./
mv apps/web/tsconfig.json ./
mv apps/web/tailwind.config.ts ./
mv apps/web/postcss.config.js ./

# Eliminar carpeta apps (opcional)
rm -rf apps/
rm -rf packages/

# Actualizar .gitignore
echo "node_modules/" > .gitignore
echo ".next/" >> .gitignore
echo ".env*" >> .gitignore
echo "!.env.example" >> .gitignore
