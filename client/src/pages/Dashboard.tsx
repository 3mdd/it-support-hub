import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const Dashboard: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.dashboard}
      subtitle={
        isRtl
          ? 'لوحة التحكم الفنية والمؤشرات التشغيلية والأنشطة التقنية الأخيرة'
          : 'Technical operations overview, quick actions, and recent activities'
      }
      icon={LayoutDashboard}
      badgeText={isRtl ? 'وحدة مستقبلية' : 'Planned Module'}
      isApprovedModule={false}
      notes={
        isRtl
          ? [
              'هيكل قاعدة البيانات والتوثيق جاهزان لدعم الإحصائيات الفنية.',
              'سيتم تصميم واجهة المستخدم لاحقاً لتجنب البطاقات الزخرفية والتركيز على الإنتاجية العملية.',
            ]
          : [
              'Database foundations and session tracking are ready to power operational statistics.',
              'UI design is slated for a subsequent phase to ensure high technician utility without visual clutter.',
            ]
      }
    />
  );
};
