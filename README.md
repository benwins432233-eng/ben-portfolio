# Ben WINS Portfolio

## Services requis en production

### TiDB Cloud
Configurez \`TIDB_DATABASE_URL\` dans les variables d'environnement Vercel avec une URL MySQL/TiDB au format :

\`\`\`text
mysql://USER:PASSWORD@HOST:4000/DATABASE
\`\`\`

Le serveur crée automatiquement la table \`portfolio_records\` au premier accès. L'état du portfolio et les identifiants d'administration sont persistés dans cette base.

Lors de la première initialisation, l'application tente de migrer l'enregistrement historique Upstash/Vercel KV si \`KV_REST_API_URL\` et \`KV_REST_API_TOKEN\` sont encore définis. Conservez ces variables jusqu'à ce que la migration soit confirmée. Si aucun ancien enregistrement n'existe, définissez \`ADMIN_DEFAULT_PASSWORD\` avant le premier accès en production.

### Cloudinary
Configurez les variables Vercel suivantes :

- \`CLOUDINARY_CLOUD_NAME\`
- \`CLOUDINARY_API_KEY\`
- \`CLOUDINARY_API_SECRET\`

Les téléversements sont signés côté serveur et envoyés directement du navigateur vers Cloudinary. Les images (10 Mo maximum) et les PDF (20 Mo maximum) sont pris en charge. Le secret API Cloudinary ne doit jamais être préfixé par \`VITE_\` ni envoyé au navigateur.

## Développement local
Copiez les variables nécessaires dans votre environnement local. En développement uniquement, l'application conserve le stockage local historique si TiDB n'est pas configuré.
