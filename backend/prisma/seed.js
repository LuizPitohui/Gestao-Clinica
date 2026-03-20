const { PrismaClient, Role, Gender, BloodType, AppointmentStatus, PaymentStatus, PaymentMethod } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { fakerPT_BR: faker } = require("@faker-js/faker");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Iniciando o Super Seed (Mock de Dados JS)...");

  // 2. Criar Admin
  const adminPassword = await bcrypt.hash("Admin@123", 12);
  await prisma.user.upsert({
    where: { email: "admin@clinica.com" },
    update: {},
    create: {
      email: "admin@clinica.com",
      password: adminPassword,
      role: Role.ADMIN,
    }
  });

  // 3. Criar Especialidades
  const specialtiesData = [
    { name: "Cardiologia", icon: "❤️" },
    { name: "Dermatologia", icon: "🔬" },
    { name: "Ortopedia", icon: "🦴" },
    { name: "Pediatria", icon: "👶" },
    { name: "Ginecologia", icon: "👩‍⚕️" },
    { name: "Neurologia", icon: "🧠" },
    { name: "Psiquiatria", icon: "🧘" },
  ];

  const specialties = [];
  for (const s of specialtiesData) {
    const spec = await prisma.specialty.upsert({
      where: { name: s.name },
      update: {},
      create: { name: s.name, icon: s.icon, description: `Especialidade de ${s.name}` }
    });
    specialties.push(spec);
  }

  // 4. Criar Convênios
  const insurancesData = ["Particular", "Unimed", "Bradesco Saúde", "SulAmérica", "Amil"];
  const insurances = [];
  for (const name of insurancesData) {
    const ins = await prisma.insurance.upsert({
      where: { name },
      update: {},
      create: { name, ansCode: faker.string.numeric(6) }
    });
    insurances.push(ins);
  }

  // 5. Criar Médicos (5)
  const doctors = [];
  const doctorPassword = await bcrypt.hash("Doctor@123", 12);
  for (let i = 0; i < 5; i++) {
    const email = faker.internet.email().toLowerCase();
    const user = await prisma.user.create({
      data: {
        email,
        password: doctorPassword,
        role: Role.DOCTOR,
      }
    });

    const doc = await prisma.doctor.create({
      data: {
        userId: user.id,
        fullName: `Dr(a). ${faker.person.fullName()}`,
        crm: faker.string.numeric(6),
        crmState: "SP",
        phone: faker.phone.number(),
        bio: faker.lorem.paragraph(),
        consultPrice: faker.number.int({ min: 150, max: 500 }),
        specialties: {
          create: { specialtyId: specialties[i % specialties.length].id }
        }
      }
    });
    doctors.push(doc);

    // Criar Schedule (Seg-Sex)
    for (let day = 1; day <= 5; day++) {
      await prisma.schedule.create({
        data: {
          doctorId: doc.id,
          dayOfWeek: day,
          startTime: "08:00",
          endTime: "18:00",
          slotDuration: 30,
        }
      });
    }
  }

  // 6. Criar Pacientes (30)
  const patients = [];
  for (let i = 0; i < 30; i++) {
    const p = await prisma.patient.create({
      data: {
        fullName: faker.person.fullName(),
        cpf: faker.string.numeric(11),
        dateOfBirth: faker.date.birthdate({ min: 1, max: 80, mode: 'age' }),
        gender: faker.helpers.arrayElement(Object.values(Gender)),
        bloodType: faker.helpers.arrayElement(Object.values(BloodType)),
        phone: faker.phone.number(),
        email: faker.internet.email().toLowerCase(),
        insuranceId: faker.helpers.arrayElement(insurances).id,
        allergies: faker.helpers.arrayElements(["Dipirona", "Penicilina", "Lactose", "Iodo", "Nenhuma"], { min: 0, max: 2 }),
        address: {
          street: faker.location.street(),
          city: faker.location.city(),
          state: "SP",
          zip: faker.location.zipCode()
        }
      }
    });
    patients.push(p);
  }

  // 7. Criar Agendamentos (Vários estados)
  console.log("📅 Criando agendamentos e histórico...");
  const statuses = Object.values(AppointmentStatus);
  
  for (const patient of patients) {
    // 2 agendamentos por paciente
    for (let j = 0; j < 2; j++) {
      const doctor = faker.helpers.arrayElement(doctors);
      const scheduledAt = faker.date.between({ from: faker.date.recent({ days: 30 }), to: faker.date.soon({ days: 15 }) });
      const endsAt = new Date(scheduledAt.getTime() + 30 * 60000);
      const status = faker.helpers.arrayElement(statuses);

      const appointment = await prisma.appointment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          scheduledAt,
          endsAt,
          status,
          notes: faker.lorem.sentence(),
          insuranceId: patient.insuranceId,
        }
      });

      // Se completado, criar prontuário e fatura
      if (status === AppointmentStatus.COMPLETED) {
        await prisma.medicalRecord.create({
          data: {
            patientId: patient.id,
            doctorId: doctor.id,
            appointmentId: appointment.id,
            chiefComplaint: faker.lorem.sentence(),
            diagnosis: faker.lorem.words(3),
            conduct: faker.lorem.paragraph(),
          }
        });

        await prisma.bill.create({
          data: {
            patientId: patient.id,
            appointmentId: appointment.id,
            amount: doctor.consultPrice,
            totalAmount: doctor.consultPrice,
            status: faker.helpers.arrayElement(Object.values(PaymentStatus)),
            paymentMethod: faker.helpers.arrayElement(Object.values(PaymentMethod)),
            dueDate: scheduledAt,
          }
        });
      }
    }
  }

  console.log("✅ Seed finalizado com sucesso!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
