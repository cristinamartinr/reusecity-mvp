"use client";

import Link from "next/link";

export default function NormasPage() {
  return (
    <main style={styles.main}>
      <Link href="/" className="back-link">
        ← Volver
      </Link>

      <h1 style={styles.h1}>Normas y privacidad</h1>

      <p style={styles.p}>
        ReUseCity es una herramienta para fomentar la reutilización urbana. Para
        un uso responsable, ten en cuenta lo siguiente:
      </p>

      <section style={styles.card}>
        <h2 style={styles.title}>Uso responsable</h2>
        <p style={styles.text}>
          Publica únicamente objetos reutilizables que estén realmente disponibles
          en la vía pública.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Privacidad y ubicación</h2>
        <p style={styles.text}>
          La ubicación publicada es aproximada y visible para otras personas. Se
          utiliza para localizar objetos y calcular su proximidad. Las zonas de
          interés y las suscripciones a alertas se vinculan a una sesión anónima.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Fotos y datos personales</h2>
        <p style={styles.text}>
          Evita incluir información personal, matrículas, caras o datos sensibles
          en las imágenes ni en el título o la descripción. Las fotografías se
          procesan para eliminar sus metadatos originales antes del análisis y
          almacenamiento. Esto no elimina los datos personales visibles en la foto.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Objetos no permitidos</h2>
        <p style={styles.text}>
          No publiques objetos peligrosos, ilegales o que puedan suponer un riesgo
          para otras personas.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Moderación de fotografías</h2>
        <p style={styles.text}>
          Antes de publicar, la fotografía procesada se envía al servicio externo
          de moderación de OpenAI para detectar posibles contenidos inapropiados.
          No se envían el título, la descripción ni las coordenadas como datos
          adicionales de la solicitud. Si el sistema detecta contenido inapropiado
          o no puede completar la comprobación, el aviso no se publica.
        </p>
        <p style={styles.text}>
          La comprobación es automática y puede cometer errores. Según la
          documentación de OpenAI, su API de moderación no conserva datos de
          forma ordinaria ni los utiliza para entrenar modelos por defecto.
          Consulta sus{" "}
          <a href="https://developers.openai.com/api/docs/guides/your-data">
            condiciones de tratamiento de datos de la API
          </a>
          {" "}para conocer los detalles y posibles excepciones.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Prevención de usos abusivos</h2>
        <p style={styles.text}>
          Para proteger el servicio, se limitan los intentos a cinco de publicación
          y diez de retirada por dirección IP en cada ventana fija de diez minutos.
          Si alcanzas el límite, tendrás que esperar a la siguiente ventana.
        </p>
        <p style={styles.text}>
          El servidor genera un identificador seudonimizado a partir de la dirección
          IP mediante una clave secreta. La tabla de control guarda este identificador,
          la operación, la ventana temporal y el contador, no la IP original.
          Una tarea automática elimina cada hora los contadores cuya ventana comenzó
          hace más de 24 horas. Este mecanismo no equivale a anonimizar la conexión.
        </p>
      </section>

      <section style={styles.card}>
        <h2 style={styles.title}>Limitaciones del MVP</h2>
        <p style={styles.text}>
          Este es un prototipo. La disponibilidad de los objetos puede variar y no
          se garantiza su existencia en el momento de la recogida. Las fotografías
          y los datos de los avisos publicados son accesibles públicamente. La
          caducidad del aviso no implica el borrado automático de sus datos o fotos.
        </p>
      </section>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    maxWidth: 720,
    margin: "0 auto",
    padding: "48px 16px",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif",
  },
  h1: {
    marginBottom: 16,
  },
  p: {
    marginBottom: 20,
    opacity: 0.85,
  },
  card: {
    border: "1px solid #ddd",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: "1.17em",
    marginBottom: 6,
  },
  text: {
    opacity: 0.85,
    lineHeight: 1.5,
  },
};