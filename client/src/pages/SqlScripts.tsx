import React from 'react';
import { Database } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const SqlScripts: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.sqlScripts}
      subtitle={
        isRtl
          ? 'المكتبة المرجعية لنصوص واستعلامات SQL مع مستويات الخطورة والاحتياطات'
          : 'Verified SQL reference scripts, risk classifications, and operational precautions'
      }
      icon={Database}
      badgeText={isRtl ? 'مرجع معتمد (قراءة ونسخ)' : 'Reference Library (Copy-Safe)'}
      isApprovedModule={false}
      notes={
        isRtl
          ? [
              'جدول نصوص SQL (sql_snippets) يدعم تصنيفات الخطورة (LOW, MEDIUM, HIGH, CRITICAL).',
              'في الإصدار الأول، تقتصر الميزة على المراجعة ونسخ الأوامر الآمن دون تنفيذ عشوائي من المنصة.',
            ]
          : [
              'Schema supports script categorization, target database types, and risk levels (LOW, MEDIUM, HIGH, CRITICAL).',
              'Strict v1 constraint: purely for technician inspection and safe clipboard copying; no arbitrary script execution.',
            ]
      }
    />
  );
};
