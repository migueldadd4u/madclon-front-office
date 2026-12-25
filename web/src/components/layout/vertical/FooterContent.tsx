'use client'

// Third-party Imports
import classnames from 'classnames'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useLang } from '@/lib/i18n'

// Component Imports
import CopiarEnlace from '@/components/dashboard/CopiarEnlace'
import EnlaceAvisoLegal from '@components/layout/shared/EnlaceAvisoLegal'
import SelloVersion from '@components/layout/shared/SelloVersion'
import VerGuion from '@/components/guion-inicial/VerGuion'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

const FooterContent = () => {
  // Hooks
  const { isBreakpointReached } = useVerticalNav()
  const { t } = useLang()

  return (
    <div
      className={classnames(verticalLayoutClasses.footerContent, 'flex items-center justify-between flex-wrap gap-4')}
    >
      <p className='flex items-center gap-2'>
        <i className='ri-shield-check-line text-success' />
        <span className='text-textSecondary'>
          {t('chrome_footer_1')}
        </span>
      </p>
      <div className='flex items-center gap-3 flex-wrap'>
        {!isBreakpointReached && (
          <span className='text-textSecondary text-sm'>
            {t('chrome_footer_2')}
          </span>
        )}
        <VerGuion texto={t('guion_ver')} />
        <EnlaceAvisoLegal />
        {/* El sello de versión es también la puerta al panel privado. */}
        <SelloVersion />
        <CopiarEnlace />
      </div>
    </div>
  )
}

export default FooterContent
