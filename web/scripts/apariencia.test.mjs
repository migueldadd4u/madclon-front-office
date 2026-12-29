// La pieza común de apariencia: su lógica, que la copia no esté retocada y que la
// configuración de este frontal valga.
import '../src/@apariencia/pruebas/nucleo.test.ts'
import { probarFrontal } from '../src/@apariencia/pruebas/frontal.ts'
import apariencia from '../src/configs/apariencia.ts'
import themeConfig from '../src/configs/themeConfig.ts'

probarFrontal(apariencia, themeConfig.settingsCookieName)
