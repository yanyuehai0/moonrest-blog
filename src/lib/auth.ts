import { prisma } from './prisma'
import bcrypt from 'bcryptjs'
import { createToken } from './jwt'

export async function verifyCredentials(username: string, password: string): Promise<string | null> {
  const user = await prisma.user.findUnique({ where: { username } })
  if (!user) return null

  const isValid = await bcrypt.compare(password, user.password)
  if (!isValid) return null

  return createToken({ userId: user.id, username: user.username })
}

export async function createUser(username: string, password: string) {
  const hashedPassword = await bcrypt.hash(password, 10)
  return prisma.user.create({
    data: { username, password: hashedPassword },
  })
}
