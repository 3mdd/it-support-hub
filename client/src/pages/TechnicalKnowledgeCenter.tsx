import React from 'react';
import { BookOpen } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const TechnicalKnowledgeCenter: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.knowledgeCenter}
      subtitle={
        isRtl
          ? 'مركز المعرفة الموحد: الأدلة والمقالات + المشاكل وحلولها المجربة'
          : 'Unified technical repository: Guides & Articles + Problems & Solutions'
      }
      icon={BookOpen}
      badgeText={isRtl ? 'هيكل موحد معتمد' : 'Confirmed Unified Structure'}
      isApprovedModule={false}
      notes={
        isRtl
          ? [
              'تم دمج قاعدة المعرفة ومكتبة استكشاف الأخطاء في هذا المركز الموحد استناداً إلى وثيقة التسليم المحدثة.',
              'يدعم نوعين من المحتوى في جدول واحد: الأدلة والمقالات (GUIDE_ARTICLE) والمشاكل والحلول (PROBLEM_SOLUTION).',
              'سيتم تصميم واجهة المستخدم لشاشات العرض والتحرير في المرحلة المخصصة.',
            ]
          : [
              'Consolidates Knowledge Base and Troubleshooting Library into a single searchable center per project baseline.',
              'Supported by unified KnowledgeEntry database schema with GUIDE_ARTICLE and PROBLEM_SOLUTION content types.',
              'Dedicated UI screens will be designed and built in the upcoming knowledge center phase.',
            ]
      }
    />
  );
};
