// Datos de ejemplo para el catálogo de eventos.
// Ejecutar con: npx prisma db seed
import 'dotenv/config';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? 'file:./dev.db',
});
const prisma = new PrismaClient({ adapter });

// Fechas relativas a hoy para que siempre sean eventos futuros
const inDays = (days: number, hour = 20) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const events = [
  {
    title: 'Noche de Rock en el Desierto',
    description:
      'Tres bandas locales de rock alternativo en un escenario al aire libre. Incluye zona de food trucks.',
    category: 'CONCIERTO',
    venue: 'Explanada del Museo del Desierto',
    city: 'Saltillo',
    date: inDays(12),
    price: 450,
    capacity: 800,
    imageUrl:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200',
  },
  {
    title: 'Orquesta Sinfónica: Clásicos del Cine',
    description:
      'La orquesta interpreta bandas sonoras icónicas del cine con proyecciones en pantalla gigante.',
    category: 'CONCIERTO',
    venue: 'Teatro de la Ciudad Fernando Soler',
    city: 'Saltillo',
    date: inDays(20, 19),
    price: 380,
    capacity: 600,
    imageUrl:
      'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200',
  },
  {
    title: 'Hackathon Sistemas Distribuidos 2027',
    description:
      '24 horas construyendo microservicios con NATS, Docker y Kubernetes. Premios para los tres primeros lugares.',
    category: 'CONFERENCIA',
    venue: 'Centro de Convenciones',
    city: 'Monterrey',
    date: inDays(30, 9),
    price: 150,
    capacity: 200,
    imageUrl:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200',
  },
  {
    title: 'Clásico Regio: Final de Temporada',
    description:
      'El partido más esperado de la temporada. Boleto general en cabecera.',
    category: 'DEPORTES',
    venue: 'Estadio BBVA',
    city: 'Monterrey',
    date: inDays(9, 21),
    price: 690,
    capacity: 1500,
    imageUrl:
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200',
  },
  {
    title: 'La Casa de Bernarda Alba',
    description:
      'Puesta en escena de la obra de Federico García Lorca por la compañía de teatro universitaria.',
    category: 'TEATRO',
    venue: 'Aula Magna',
    city: 'Saltillo',
    date: inDays(15, 18),
    price: 120,
    capacity: 300,
    imageUrl:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?w=1200',
  },
  {
    title: 'Festival Sonoro del Norte',
    description:
      'Dos días de música electrónica, arte urbano y gastronomía local. Acceso a ambos días.',
    category: 'FESTIVAL',
    venue: 'Parque Fundidora',
    city: 'Monterrey',
    date: inDays(60, 16),
    price: 1250,
    capacity: 5000,
    imageUrl:
      'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200',
  },
];

async function main() {
  for (const event of events) {
    await prisma.event.upsert({
      where: { title: event.title },
      update: {},
      create: event,
    });
  }
  console.log(`Seed listo: ${events.length} eventos`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
