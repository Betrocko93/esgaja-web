Escuela Secundaria General "Adalberto J. Argüelles" — Sitio Web Institucional
===========================================================================

Este paquete está listo para publicarse GRATIS usando GitHub Pages + Supabase.

Estructura de archivos:
esgaja-web/
├── index.html                  # Página principal
├── css/styles.css              # Estilos complementarios
├── js/
│   ├── supabase-config.js      # Aquí pegas tu URL y llave pública de Supabase
│   └── app.js                  # Lógica (usa Supabase si está configurado, o modo local de prueba)
├── assets/img/                 # Escudo y fotografías del plantel
├── supabase-setup.sql          # Script SQL para crear tablas, permisos y almacenamiento
└── README.txt                  # Estas instrucciones

PASO 1: Configurar Supabase (Base de datos y fotos gratis)
1. Crea una cuenta gratuita en https://supabase.com y crea un nuevo proyecto.
2. Ve a "SQL Editor" -> "New query", pega todo el contenido de "supabase-setup.sql" y presiona "Run".
3. Crea el primer administrador:
   - Ve a "Authentication" -> "Users" -> "Add user" y crea el correo y contraseña del director/admin.
   - Copia el "User UID" del usuario creado y ejecuta en SQL Editor:
     insert into public.admin_profiles (user_id, email, name, role)
     values ('PEGA-AQUI-EL-UID', 'direccion@esgaja.edu.mx', 'Prof. Alejandro Garza', 'Dirección');
4. Ve a "Project Settings" -> "API", copia el "Project URL" y la clave "anon public",
   y pégalas dentro de "js/supabase-config.js".

PASO 2: Publicar en GitHub Pages (Gratis)
1. Crea un repositorio en https://github.com (por ejemplo: "esgaja-web").
2. Sube TODO el contenido de la carpeta "esgaja-web/" (index.html en la raíz del repositorio).
3. Ve a "Settings" -> "Pages" -> en Source elige "Deploy from a branch", rama "main" y carpeta "/ (root)".
4. En 1 minuto GitHub te dará tu enlace público con HTTPS listo para compartir con alumnos y padres.
