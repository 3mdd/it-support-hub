import React from 'react';
import { CheckSquare } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const Checklists: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.checklists}
      subtitle={
        isRtl
          ? 'مكتبة القوائم المعتمدة، منشئ الإجراءات، مركز الاعتماد، وسجلات التنفيذ'
          : 'Approved checklist templates, builder, approval workflow, and execution tracker'
      }
      icon={CheckSquare}
      badgeText={isRtl ? 'تصاميم معتمدة (الوحدة 3)' : 'Approved Designs (Module 3)'}
      isApprovedModule={true}
      notes={
        isRtl
          ? [
              'جميع الشاشات الـ 10 لمنشئ القوائم، مكتبة القوالب، طابور الاعتماد، وشاشة مراجعة الاعتماد معتمدة باللغتين.',
              'تم تهيئة القالب النموذجي TPL-DB-101 (تثبيت SQL Server الجديد) بإصدار v1.0 وحالته بانتظار الاعتماد.',
              'تطبق قاعدة التجميد الصارمة: تجميد نصوص الخطوات عند بدء التنفيذ لضمان عدم تأثر التنفيذات بأي تعديل مستقبلي للقالب.',
            ]
          : [
              'All 10 screen types for Templates Library, Builder, Approval Queue, Review Submission, and Execution are approved.',
              'Seeded prototype template TPL-DB-101 (New SQL Server Setup) is loaded in DB with 6 procedure steps.',
              'Strict immutable version snapshotting ensures in-progress executions are never altered by template updates.',
            ]
      }
    />
  );
};
