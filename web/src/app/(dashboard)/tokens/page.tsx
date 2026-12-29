'use client'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'

// Third-party Imports
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

// Component Imports
import DataGate from '@/components/dashboard/DataGate'
import ParaQuienDecide from '@/components/dashboard/ParaQuienDecide'
import CountUp from '@/components/dashboard/CountUp'
import AvisoSoloLectura from '@/components/dashboard/AvisoSoloLectura'

// Hook Imports
import { useLang } from '@/lib/i18n'

// Data Imports
import { fmt, fmtCorto } from '@/lib/data'
import { fmtImporte } from '@/lib/importe.mjs'

const COLORES_CLON = [
  'var(--mui-palette-primary-main)',
  'var(--mui-palette-success-main)',
  'var(--mui-palette-info-main)',
  'var(--mui-palette-warning-main)',
  'var(--mui-palette-error-main)',
  'var(--mui-palette-secondary-main)',
  'var(--mui-palette-primary-light)',
  'var(--mui-palette-text-disabled)'
]

const TokensPage = () => {
  const { t, lang } = useLang()

  return (
  <DataGate necesita={['tokens']}>
    {({ tokens }) => {
      const c = tokens.contador

      const observaciones = (tokens.observaciones_30d ?? []).filter(o => {
        const age = Date.now() - Date.parse(o.observed_at)

        return o.days === 30 && age >= 0 && age <= 86400000 && Number.isFinite(o.tokens) && o.tokens >= 0 && Number.isFinite(o.amount) && o.amount >= 0
      })

      const euros = observaciones.filter(o => o.currency === 'EUR').sort((a, b) => b.amount - a.amount)[0]
      const eurosRegistro = c.ventana_30d == null ? null : c.ventana_30d / 1000000 * 3
      const eurosMayor = euros && (eurosRegistro == null || euros.amount > eurosRegistro) ? euros : null
      const mayorTokens = observaciones.reduce((a, b) => b.tokens > (a?.tokens ?? -1) ? b : a, observaciones[0])
      const datosClon = tokens.por_clon.toSorted((a, b) => (b.tokens ?? 0) - (a.tokens ?? 0))

      return (
        <Grid container spacing={6}>
          <Grid size={12}>
            <Typography component='h1' variant='h4' className='mbe-1'>{t('tokens_titulo')}</Typography>
            <Typography color='text.secondary' className='max-is-3xl'>
              {t('tokens_intro_1')} {t('consumo_alcance')}
            </Typography>
            <AvisoSoloLectura />
          </Grid>

          <Grid size={12}>
            <ParaQuienDecide pagina='tokens' />
          </Grid>

          {/* Contador común */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card className='bs-full fo-card-hover border border-solid border-success'>
              <CardContent className='flex flex-col gap-1'>
                <Typography variant='body2' color='customColors.textoLogro' fontWeight={600}>{t('tokens_medido')}</Typography>
                <Typography variant='h3' className='font-mono'><CountUp to={c.medido_tokens} format={n => fmtCorto(n, lang)} /></Typography>
                <Typography variant='caption' color='text.secondary' className='font-mono'>
                  {fmt(c.medido_tokens, lang)} tokens · {fmt(c.medido_llamadas, lang)} {t('tokens_llamadas')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card className='bs-full fo-card-hover'>
              <CardContent className='flex flex-col gap-1'>
                <Typography variant='body2' color='text.secondary' fontWeight={600}>{t('tokens_estimado')}</Typography>
                <Typography variant='h3' className='font-mono'><CountUp to={c.estimado_tokens} format={n => fmtCorto(n, lang)} /></Typography>
                <Typography variant='caption' color='text.secondary' className='font-mono'>
                  {t('tokens_banda')}: {fmtCorto(c.banda_p25, lang)} – {fmtCorto(c.banda_p75, lang)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Card className='bs-full fo-card-hover'>
              <CardContent className='flex flex-col gap-1'>
                <Typography variant='body2' fontWeight={600}>{t('tokens_total')}</Typography>
                <Typography variant='h3' className='font-mono'><CountUp to={c.total_tokens} format={n => fmtCorto(n, lang)} /></Typography>
                <Typography variant='caption' color='text.secondary' className='font-mono'>
                  {fmt(c.total_llamadas, lang)} {t('tokens_llamadas')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Cobertura + ventanas */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Card className='bs-full'>
              <CardContent className='flex flex-col gap-2'>
                <div className='flex items-baseline justify-between'>
                  <Typography variant='h6'>{t('tokens_cobertura')}</Typography>
                  <Typography variant='h5' className='font-mono'>{c.cobertura_pct ?? '—'} %</Typography>
                </div>
                <LinearProgress
                  variant='determinate'
                  value={c.cobertura_pct ?? 0}
                  color='success'
                  aria-label={`${t('tokens_cobertura')}: ${c.cobertura_pct ?? 0} %`}
                />
                <Typography variant='caption' color='text.secondary'>
                  {t('tokens_cobertura_caption')}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card className='bs-full'>
              <CardContent>
                <Typography variant='h6' className='mbe-3'>{t('tokens_ventanas')}</Typography>
                <div className='flex gap-3'>
                  {[
                    { l: t('tokens_30d'), v: c.ventana_30d },
                    { l: t('tokens_7d'), v: c.ventana_7d },
                    { l: t('tokens_hoy'), v: c.hoy }
                  ].map(w => (
                    <Card key={w.l} variant='outlined' className='flex-auto text-center p-3'>
                      <Typography variant='h6' className='font-mono'>{fmtCorto(w.v, lang)}</Typography>
                      <Typography variant='caption' color='text.secondary'>{w.l}</Typography>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Grid>

          {/* Valor estimado en euros */}
          <Grid size={12}>
            <Card className='fo-card-hover' sx={{ background: 'linear-gradient(135deg, rgba(122,127,255,.10), rgba(6,201,168,.10))' }}>
              <CardContent className='flex flex-col gap-2'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <div className='flex flex-col gap-1'>
                    <Typography variant='h6'>{t('eur_titulo')}</Typography>
                    <Typography variant='body2' color='text.secondary'>{t('eur_valor')}</Typography>
                  </div>
                  <Typography variant='h3' className='font-mono' sx={{ background: 'linear-gradient(90deg,#7A7FFF,#06C9A8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>
                    <CountUp to={eurosMayor?.amount ?? eurosRegistro} format={n => `~ ${fmtImporte(n, lang)} €`} />
                  </Typography>
                </div>
                <Typography variant='caption' color='text.secondary'>
                  {eurosMayor ? `${eurosMayor.source} · ${eurosMayor.manual ? eurosMayor.observed_at.slice(0, 10) : eurosMayor.observed_at} · ${t('consumo_manual')}` : t('eur_nota')}
                </Typography>
                {observaciones.length > 0 && <Typography variant='body2'>
                  {t('consumo_mayor')}: {fmtCorto(Math.max(c.ventana_30d ?? 0, mayorTokens?.tokens ?? 0), lang)} tokens. {t('consumo_solape')}
                </Typography>}
                {observaciones.length > 0 && <Typography variant='body2' color='text.secondary'>{t('consumo_puente')}</Typography>}
                {observaciones.map(o => <Typography key={o.source} variant='caption' color='text.secondary'>
                  {o.source}: {o.approximate_tokens ? '≈ ' : ''}{fmtCorto(o.tokens, lang)} tokens · ≈ {fmtImporte(o.amount, lang)} {o.currency} {t('consumo_lista')} · {o.manual ? o.observed_at.slice(0, 10) : o.observed_at} · {o.manual ? t('consumo_captura') : t('consumo_local')}
                </Typography>)}
                <Typography variant='caption' color='customColors.textoLogro' fontWeight={600}>{t('consumo_no_factura')}</Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Por clon */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card className='bs-full'>
              <CardHeader
                title={t('tokens_por_clon')}
                subheader={t('tokens_por_clon_sub')}
              />
              <CardContent className='bs-72'>
                <ResponsiveContainer width='100%' height='100%'>
                  <BarChart data={datosClon} layout='vertical' margin={{ left: 8, right: 24 }}>
                    <XAxis type='number' hide />
                    <YAxis
                      type='category'
                      dataKey='clon'
                      width={90}
                      tick={{ fill: 'var(--mui-palette-text-secondary)', fontSize: '0.75rem' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--mui-palette-action-hover)' }}
                      contentStyle={{
                        background: 'var(--mui-palette-background-paper)',
                        border: '1px solid var(--mui-palette-divider)',
                        borderRadius: 8
                      }}
                      formatter={(v: number) => [`${fmt(v, lang)} tokens`, '']}
                    />
                    <Bar dataKey='tokens' radius={[0, 4, 4, 0]} isAnimationActive={false}>
                      {datosClon.map((d, i) => (
                        <Cell key={d.clon} fill={COLORES_CLON[i % COLORES_CLON.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Por modelo */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Card className='bs-full'>
              <CardHeader title={t('tokens_por_modelo')} subheader={t('tokens_por_modelo_sub')} />
              <TableContainer tabIndex={0} role='region' aria-label={t('tokens_tabla_region')}>
                <Table size='small'>
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('tokens_modelo')}</TableCell>
                      <TableCell align='right'>Tokens</TableCell>
                      <TableCell align='right'>{t('tokens_llamadas')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tokens.por_modelo.slice(0, 8).map(m => (
                      <TableRow key={m.modelo} hover>
                        <TableCell><span className='font-mono text-sm'>{m.modelo}</span></TableCell>
                        <TableCell align='right'><span className='font-mono'>{fmtCorto(m.total, lang)}</span></TableCell>
                        <TableCell align='right'><span className='font-mono text-textSecondary'>{fmt(m.llamadas, lang)}</span></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      )
    }}
  </DataGate>
  )
}

export default TokensPage
