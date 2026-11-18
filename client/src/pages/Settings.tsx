import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const Settings: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.settings}
      subtitle={
        isRtl
          ? 'إعدادات النظام العامة وتفضيلات المستخدم وصلاحيات الوصول'
          : 'System configurations, user preferences, and administrative controls'
      }
      icon={SettingsIcon}
      badgeText={isRtl ? 'وحدة مستقبلية' : 'Planned Module'}
      isApprovedModule={false}
      notes={
        isRtl
          ? [
              'موقعها مثبت في أسفل القائمة الجانبية (anchored at the bottom) لجميع الشاشات.',
              'سيتم تحديد خيارات الإعدادات المعتمدة بدقة بدلاً من استحداث خيارات غير ضرورية.',
            ]
          : [
              'Anchored permanently at the bottom of the sticky sidebar across all layouts.',
              'Operational scope will be explicitly refined rather than inventing unnecessary enterprise configuration knobs.',
            ]
      }
    />
  );
};
