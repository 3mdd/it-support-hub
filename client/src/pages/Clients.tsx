import React from 'react';
import { Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { RoutePlaceholder } from '../components/common/RoutePlaceholder';

export const Clients: React.FC = () => {
  const { t, isRtl } = useLanguage();

  return (
    <RoutePlaceholder
      title={t.nav.clients}
      subtitle={
        isRtl
          ? 'إدارة الملفات الفنية للعملاء، سجلات جمع البيانات، وبيانات الاعتماد'
          : 'Client technical profiles, data collection records, and access credentials'
      }
      icon={Users}
      badgeText={isRtl ? 'تصاميم معتمدة (الوحدتان 1 و 2)' : 'Approved Designs (Modules 1 & 2)'}
      isApprovedModule={true}
      notes={
        isRtl
          ? [
              'المخططات والشاشات الـ 8 الخاصة بملف العميل وسجلات جمع البيانات معتمدة بالكامل باللغتين.',
              'شاشات بيانات الاعتماد الـ 6 وخزينة التشفير معتمدة وجاهزة للتنفيذ في الخطوة التالية.',
              'تم تهيئة العميل النموذجي CL-9042 في قاعدة بيانات Microsoft SQL Server.',
            ]
          : [
              'All 8 screen types for Client Profile and Data Collection are fully approved in EN and AR.',
              'All 6 screen types for Access Credentials and AES-256 vault modals are approved.',
              'Seeded prototype client CL-9042 is verified in Microsoft SQL Server.',
            ]
      }
    />
  );
};
