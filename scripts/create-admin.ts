import { prisma } from '../src/lib/prisma.js'
import bcrypt from 'bcryptjs'

async function createAdmin() {
  const username = process.argv[2]
  const password = process.argv[3]

  if (!username || !password) {
    console.error('Usage: npx ts-node scripts/create-admin.ts <username> <password>')
    process.exit(1)
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
    })
    console.log(`Admin user created: ${user.username}`)
  } catch (error) {
    console.error('Failed to create admin:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

createAdmin()
