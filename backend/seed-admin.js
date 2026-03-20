const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@clinica.com" },
    update: {},
    create: {
      email: "admin@clinica.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin criado: ${admin.email}`);

  const receptionistPassword = await bcrypt.hash("Recepcao@123", 12);
  const recepcao = await prisma.user.upsert({
    where: { email: "recepcao@clinica.com" },
    update: {},
    create: {
      email: "recepcao@clinica.com",
      password: receptionistPassword,
      role: "RECEPTIONIST",
    },
  });
  console.log(`✅ Recepcionista criada: ${recepcao.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
