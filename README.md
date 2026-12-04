# ZeroX

Aplicación de escritorio para Windows con catálogo, búsqueda y reproducción. Inicio abre el catálogo destacado. La navegación superior se puede recorrer con las flechas.

## Ejecutar desde el código

En Windows, instala Node.js. Desde la raíz del proyecto, ejecuta:

```sh
npm ci
npm start
```

## Fuentes y versiones

La interfaz admite listas M3U desde Configuración. Si administras una fuente compatible, configura sus credenciales por fuera del repositorio. El cliente admite las variables ZEROX_SEED_URL, ZEROX_KINO_SEED_URL, ZEROX_KINO_BEARER_DEFAULT, ZEROX_SHARED_EMAIL y ZEROX_SHARED_PASSWORD_RAW. Algunas secciones dependen de que sus proveedores respondan.

Las versiones del proyecto se pueden publicar en [ZeroX en GitHub](https://github.com/replayfix/ZeroX-streaming/releases). La aplicación no busca ni instala actualizaciones automáticamente.

## Créditos

ZeroX se desarrolló sobre [Super TV PC Edition v2.1.0](https://github.com/Jeremy200045/XuperTV-webOS-Desktop/releases/tag/v2.1.0), de Jeremy200045, a partir del [port para webOS de CristiancoDEV](https://github.com/cristianco7/XUPER-HYDRA-PORT-WEBOS). Las dependencias conservan sus respectivas licencias.

## Administración local

El perfil ofrece **Mi perfil**, **Sobre nosotros** y **Diagnóstico**. Para habilitar el acceso local a los ajustes avanzados en una instalación de Windows, coloca en `build/owner-sid.sha256` el hash SHA-256 hexadecimal del SID de la cuenta de Windows propietaria (el SID se obtiene con `whoami /user`). Guarda ese archivo en la instalación correspondiente. Git excluye esa configuración local. La comprobación identifica la cuenta de Windows que ejecuta la aplicación y controla la visibilidad del panel.
