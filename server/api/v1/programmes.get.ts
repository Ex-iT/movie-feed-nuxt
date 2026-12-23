import getProgrammes from '@/utils/api/getProgrammes'

export default defineEventHandler(async () => {
  return await getProgrammes()
})
