import getProgrammes from '@/utils/api/getProgrammes'

export default defineEventHandler(async (event) => {
  const data = await getProgrammes()
  if (!data.log.success) {
    // Never let Nitro SWR or Vercel's edge cache a transient upstream error.
    setResponseHeader(event, 'Cache-Control', 'no-store')
  }
  return data
})
