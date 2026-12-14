import { Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Select } from '@/shared/ui/atoms/Select';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <div className="flex items-center gap-1.5" title={t('topbar.language')}>
      <Globe className="h-3.5 w-3.5 text-[var(--text-muted)]" />
      <Select
        aria-label={t('topbar.language')}
        value={i18n.language.startsWith('es') ? 'es' : 'en'}
        onChange={(e) => void i18n.changeLanguage(e.target.value)}
      >
        <option value="en">EN</option>
        <option value="es">ES</option>
      </Select>
    </div>
  );
}
