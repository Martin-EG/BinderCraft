import type { LegalMessages } from '../types/legal';

export const legalEs: LegalMessages = {
  acceptance:
    'Al crear una cuenta aceptas los términos. El aviso de privacidad explica qué guardamos.',
  contactEmail: 'Escríbenos a:',
  contactMissing: 'Todavía no se ha publicado el correo de soporte.',
  contactTitle: 'Contacto',
  links: { privacy: 'Privacidad', terms: 'Términos', support: 'Ayuda' },
  navigation: 'Privacidad, términos y ayuda',
  operator: (name) => `Responsable de este sitio y de tus datos: ${name}`,
  updated: (date) => `Última actualización: ${date}`,
  documents: {
    privacy: {
      title: 'Aviso de privacidad',
      intro:
        'Este aviso explica qué guarda BinderCraft, quién lo recibe y cómo borrarlo.',
      sections: [
        {
          title: 'Qué guardamos',
          items: [
            'Tu cuenta: correo, contraseña (el servicio de acceso solo conserva una versión cifrada que no se puede leer), idioma y el código de invitación que usaste.',
            'Tu contenido: carpetas, páginas, cartas, fotos de cartas, imágenes, textos y diseños que guardas.',
            'Enlaces compartidos: si cada enlace está activo, una huella del enlace y un conteo de visitas recientes. No registramos quiénes son los visitantes.',
            'Invitaciones: los códigos que creas y cuántas veces se usó cada uno.',
            'Reportes sobre una carpeta compartida: el motivo, los detalles que escribe quien reporta, el enlace y la fecha.',
            'Decisiones sobre enlaces reportados: qué se decidió, el identificador de la carpeta, el identificador de la cuenta administradora que decidió, la cantidad de reportes cerrados y la fecha.',
            'Datos técnicos: el espacio que usas, un conteo de cambios recientes, y la dirección IP, el navegador y la hora de las solicitudes en los registros del servicio de acceso y del alojamiento.',
            'Para evitar abusos, nuestro servidor cuenta las solicitudes de cada dirección IP a las carpetas compartidas y a la lista de espera, de un minuto en un minuto. La cuenta se queda en su memoria y no se guarda en la base de datos ni en registros.',
          ],
        },
        {
          title: 'Lista de espera de la beta',
          paragraphs: [
            'Si te unes a la lista de espera, guardamos tu correo, el idioma de la página, el día en que te uniste y qué versión del texto de consentimiento aceptaste. Solo los usamos para enviarte correos sobre la beta de BinderCraft.',
            'La lista está en nuestra base de datos en Supabase y ninguna página de este sitio la muestra. Conservamos tu correo hasta que lo elimines con el formulario al final de esta página, que no cambia una cuenta de BinderCraft.',
          ],
        },
        {
          title: 'Fotos e imágenes',
          paragraphs: [
            'Las imágenes son privadas en tu cuenta, salvo que compartas la carpeta que las muestra. Antes de subir una imagen, tu navegador elimina datos ocultos como el lugar donde se tomó la foto. Después, nuestro servidor revisa cada archivo y vuelve a eliminar esos datos antes de guardarlo. Las imágenes subidas antes del 28 de diciembre de 2026 pueden conservarlos en el archivo original, al que solo tienen acceso tú y quien opera el sitio.',
            'Lo que se ve en una imagen se queda en ella. No subas documentos ni fotos de personas que no estén de acuerdo.',
          ],
        },
        {
          title: 'Para qué lo usamos',
          paragraphs: [
            'Para que la app funcione: iniciar tu sesión, guardar y mostrar tus carpetas, enviar correos de la cuenta, aplicar límites, evitar abusos y revisar reportes.',
            'No hay publicidad ni analítica de uso, y no vendemos tus datos. Los correos de la cuenta no rastrean si los abres o haces clic.',
          ],
        },
        {
          title: 'Quién recibe tus datos',
          items: [
            'Supabase: base de datos, inicio de sesión y almacenamiento de archivos.',
            'Vercel: aloja el sitio y recibe las solicitudes que tu navegador le hace.',
            'Resend: envía los correos de confirmación y de contraseña, así que recibe tu correo y el mensaje.',
            'GitHub: ejecuta la copia de seguridad diaria, así que los datos pasan por sus servidores mientras se cifran.',
            'Backblaze: guarda las copias de seguridad cifradas y no tiene la clave para leer la base de datos ni las imágenes.',
            'TCGdex: el catálogo de cartas. Tu navegador le pide directamente búsquedas, datos, precios e imágenes de cartas, así que recibe tu dirección IP y lo que buscas. Esto también pasa con quien visita una carpeta compartida que tenga cartas del catálogo.',
            'Las personas con tu enlace compartido, como se explica abajo.',
            'Quien opera BinderCraft, que puede acceder a los datos guardados para dar el servicio, ayudarte y revisar reportes.',
            'Autoridades, cuando la ley lo exija.',
          ],
          paragraphs: [
            'Estos proveedores pueden tratar datos fuera de tu país, incluso en Estados Unidos.',
          ],
        },
        {
          title: 'Carpetas compartidas',
          paragraphs: [
            'Una carpeta es privada hasta que creas un enlace. Cualquiera con el enlace puede ver su nombre, portada, páginas, cartas con sus datos, tus fotos de cartas ya recortadas y tus diseños, incluidas las partes que quedan fuera de los bolsillos. No puede ver tu correo, los archivos originales ni otras carpetas.',
            'Puedes desactivar el enlace. Las páginas ya abiertas pueden mostrar imágenes hasta 10 minutos más, y las copias o capturas que hayan hecho los visitantes no se pueden recuperar.',
          ],
        },
        {
          title: 'Cookies y almacenamiento del navegador',
          items: [
            'Cookies que mantienen tu sesión iniciada.',
            'Una cookie que recuerda el idioma que eliges, durante un año.',
            'Una cookie que permite a tu navegador cargar las imágenes de una carpeta compartida que abres.',
            'Tu tema claro u oscuro, guardado en tu navegador.',
            'Las carpetas que las primeras versiones guardaban solo en tu navegador siguen ahí hasta que borres sus datos.',
          ],
          paragraphs: ['Ninguno se usa para publicidad ni analítica.'],
        },
        {
          title: 'Herramientas de imagen con IA',
          paragraphs: [
            'BinderCraft puede redactar un prompt para una herramienta de imagen, pero no le envía nada. La herramienta que elijas recibe lo que tú pegues y adjuntes, según sus propios términos.',
          ],
        },
        {
          title: 'Cuánto tiempo lo conservamos',
          paragraphs: [
            'Tu contenido se conserva hasta que lo borres o borres tu cuenta. Algunos archivos de contenido borrado pueden quedar hasta que borres la cuenta. Los reportes se conservan hasta que se borre la carpeta. El registro de decisiones sobre enlaces reportados no tiene una fecha límite y se conserva aunque se borre la carpeta o la cuenta.',
            'Los registros de las solicitudes se conservan alrededor de 1 hora en nuestro alojamiento (Vercel) y 1 día en el servicio de base de datos e inicio de sesión (Supabase). Los correos que enviamos y sus registros permanecen 30 días en Resend.',
            'Cada día guardamos una copia de seguridad cifrada de la base de datos y de las imágenes en un almacenamiento aparte. La usamos solo para recuperar el servicio.',
            'Cada copia se borra unos 30 días después de hacerse. Si las copias nuevas fallan, conservamos la última completa hasta que haya otra. Por eso, lo que borres puede seguir en las copias unos 30 días, y volver por un tiempo si restauramos una.',
            'La lista de archivos de cada copia no va cifrada: contiene identificadores internos y tipos de archivo, sin nombres, correos ni imágenes.',
            'El servicio de inicio de sesión también puede guardar en nuestra base de datos un historial de la actividad de la cuenta, sin un plazo fijo. Los proveedores pueden conservar más tiempo sus propias copias de seguridad, según sus políticas.',
          ],
        },
        {
          title: 'Cómo borrar tu cuenta',
          items: [
            'Inicia sesión y abre “Cuenta” desde tus carpetas.',
            'Elige “Eliminar cuenta” y escribe tu contraseña.',
          ],
          paragraphs: [
            'El borrado es inmediato y no se puede deshacer, aunque las copias de seguridad conservan los datos hasta que vencen. Elimina tu cuenta, carpetas, cartas, fotos, diseños, enlaces compartidos, códigos de invitación y los reportes sobre tus carpetas. El registro de decisiones sobre enlaces reportados se conserva. Las cuentas creadas con tus códigos se quedan. Descarga antes los diseños que quieras conservar.',
            'Si no puedes iniciar sesión, escríbenos desde el correo de tu cuenta y pide que la borremos. Después escribimos a ese correo y no borramos nada hasta que contestes.',
          ],
        },
        {
          title: 'Tus derechos',
          paragraphs: [
            'Puedes pedir acceso, rectificación o cancelación de tus datos, u oponerte a su uso. Escríbenos. Antes de actuar, escribimos al correo de tu cuenta y esperamos tu respuesta.',
            'Cuando cambiemos este aviso, cambiaremos su fecha.',
          ],
        },
      ],
    },
    terms: {
      title: 'Términos de uso',
      intro:
        'Estos términos aplican cuando usas BinderCraft o abres una carpeta compartida.',
      sections: [
        {
          title: 'El servicio',
          paragraphs: [
            'BinderCraft te ayuda a planear y diseñar carpetas de cartas coleccionables. Está en una etapa temprana: se ofrece tal como es, puede fallar, cambiar o dejar de funcionar, y hoy no pide ningún pago. Conserva tus propias copias de lo que te importe.',
          ],
        },
        {
          title: 'Tu cuenta',
          paragraphs: [
            'Necesitas un código de invitación. Mantén tu contraseña en privado y usa tu propio correo. Cada cuenta tiene límites de espacio, carpetas y cartas.',
          ],
        },
        {
          title: 'Tu contenido',
          paragraphs: [
            'Lo que subes y creas sigue siendo tuyo. Nos permites guardarlo, procesarlo y mostrarlo solo en lo necesario para dar el servicio, incluso a las personas a quienes des un enlace compartido.',
            'Sube solo lo que tengas derecho a usar. No subas contenido ilegal u ofensivo, ni información personal de otras personas sin su permiso.',
          ],
        },
        {
          title: 'Reportes y retiro',
          paragraphs: [
            'Cualquiera que vea una carpeta compartida puede reportarla. Podemos bloquear un enlace, o retirar contenido o una cuenta que incumpla estos términos o la ley.',
          ],
        },
        {
          title: 'Cartas, precios e impresión',
          items: [
            'BinderCraft no está afiliado a Nintendo, The Pokémon Company ni a ninguna editorial de cartas. Los nombres e imágenes de las cartas son de sus dueños.',
            'Los datos y precios del catálogo vienen de TCGdex, pueden estar equivocados o desactualizados y no son un avalúo.',
            'Las medidas de los bolsillos para imprimir son estimadas. Imprime una página de prueba antes de usar buen papel.',
          ],
        },
        {
          title: 'Responsabilidad',
          paragraphs: [
            'Hasta donde la ley lo permita, no respondemos por pérdida de datos, materiales de impresión u otros daños indirectos por usar el servicio. Nada de esto elimina los derechos que te da la ley.',
          ],
        },
        {
          title: 'Terminación y cambios',
          paragraphs: [
            'Puedes borrar tu cuenta cuando quieras. Podemos cambiar estos términos y, al hacerlo, cambiaremos su fecha. Si no estás de acuerdo, deja de usar el servicio.',
          ],
        },
      ],
    },
    support: {
      title: 'Ayuda y soporte',
      intro: 'Respuestas a preguntas comunes y cómo contactarnos.',
      sections: [
        {
          title: 'Olvidé mi contraseña',
          paragraphs: [
            'En la pantalla de inicio de sesión, elige “¿Olvidaste tu contraseña?”. Abre el enlace en el mismo navegador.',
          ],
        },
        {
          title: 'Quiero borrar mi cuenta',
          paragraphs: [
            'Abre “Cuenta” desde tus carpetas y elige “Eliminar cuenta”. Si no puedes iniciar sesión, escríbenos desde el correo de tu cuenta.',
          ],
        },
        {
          title: 'Una carpeta compartida muestra algo que no debería',
          paragraphs: [
            'Usa “Reportar carpeta” en la página compartida. No necesitas cuenta.',
          ],
        },
        {
          title: 'Algo no funciona',
          paragraphs: [
            'Escríbenos qué hiciste, qué viste, tu dispositivo y tu navegador. Nunca envíes tu contraseña.',
          ],
        },
      ],
    },
  },
};
