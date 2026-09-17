import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const especialidades = [
    { nome: 'Pediatria', sigla: 'PED' },
    { nome: 'Dermatologia', sigla: 'DER' },
    { nome: 'Odontologia', sigla: 'ODO' },
    { nome: 'Cardiologia', sigla: 'CAR' },
    { nome: 'Urologia', sigla: 'URO' },
    { nome: 'Ortopedia', sigla: 'ORT' },
    { nome: 'Ginecologia', sigla: 'GIN' },
    { nome: 'Oftalmologia', sigla: 'OFT' },
    { nome: 'Neurologia', sigla: 'NEU' },
    { nome: 'Psiquiatria', sigla: 'PSI' },
  ];

  console.log('Iniciando o seed de especialidades...');

  for (const esp of especialidades) {
    await prisma.especialidade.create({
      data: esp,
    });
  }

  console.log('Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
