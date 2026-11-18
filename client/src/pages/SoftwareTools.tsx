import React from 'react';
import { Wrench } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const SoftwareTools: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.softwareTools}
      subtitle={
        isRtl
          ? 'دليل البرامج والأدوات المعتمدة ومواقع الشبكة الرسمية وملاحظات التثبيت'
          : 'Approved technician tools, utilities, repository locations, and setup guides'
      }
      icon={Wrench}
      badgeText={isRtl ? 'وحدة مستقبلية' : 'Planned Module'}
      isApprovedModule={false}
      notes={
        isRtl
          ? [
              'جدول البرامج والأدوات (software_items) مهيأ في قاعدة البيانات.',
              'يركز على توثيق المسارات المعتمدة على الشبكة الداخلية وملاحظات التثبيت التقنية.',
            ]
          : [
              'Dedicated software_items schema table is generated in SQL Server.',
              'Focuses on documenting verified internal network shares and version-controlled installation notes.',
            ]
      }
    />
  );
};
