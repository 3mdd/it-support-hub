/**
 * IT Support Hub - Database Seed Script
 * Baseline: docs/IT_Support_Hub_Project_Handoff_Updated.txt
 * 
 * Safe, fictional prototype data only.
 * CRITICAL IMMUTABILITY RULE:
 * PUBLISHED and SUPERSEDED ChecklistTemplateVersion records, their steps,
 * and their ChecklistStepInstructionImage records must never be mutated or deleted in place.
 */

import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { encryptSecret } from '../src/utils/vault.js';

// Load server/.env so CREDENTIAL_ENCRYPTION_KEY is available for vault.ts
// (seed runs outside the normal server startup that loads config.ts)
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting IT Support Hub database seed...');

  const defaultPassword = 'SupportHub@2026';
  const passwordHash = await argon2.hash(defaultPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  // 1. Seed Users
  console.log('Seeding users...');
  const usersData = [
    {
      username: 'tariq',
      email: 'tariq@supporthub.internal',
      fullNameEn: 'Tariq Al-Mansoor',
      fullNameAr: 'طارق المنصور',
      role: 'TECHNICIAN',
      preferredLanguage: 'EN',
      passwordHash,
      isActive: true,
    },
    {
      username: 'david',
      email: 'david@supporthub.internal',
      fullNameEn: 'David K.',
      fullNameAr: 'ديفيد ك.',
      role: 'APPROVER',
      preferredLanguage: 'EN',
      passwordHash,
      isActive: true,
    },
    {
      username: 'admin',
      email: 'admin@supporthub.internal',
      fullNameEn: 'System Admin',
      fullNameAr: 'مدير النظام',
      role: 'ADMIN',
      preferredLanguage: 'AR',
      passwordHash,
      isActive: true,
    },
    {
      username: 'viewer',
      email: 'viewer@supporthub.internal',
      fullNameEn: 'Read-Only Auditor',
      fullNameAr: 'مراقب التدقيق',
      role: 'READ_ONLY',
      preferredLanguage: 'EN',
      passwordHash,
      isActive: true,
    },
  ];

  const seededUsers: Record<string, string> = {};

  for (const u of usersData) {
    const existing = await prisma.user.findUnique({ where: { username: u.username } });
    if (!existing) {
      const created = await prisma.user.create({ data: u });
      seededUsers[u.username] = created.id;
      console.log(`  ✓ Created user: ${u.username} (${u.role})`);
    } else {
      seededUsers[u.username] = existing.id;
      console.log(`  • User already exists: ${u.username}`);
    }
  }

  // 2. Seed Client
  console.log('Seeding prototype client...');
  const clientData = {
    code: 'CL-9042',
    nameEn: 'Client ABC Trading',
    nameAr: 'شركة أ ب ج للتجارة',
    contactName: 'Khalid Al-Ghamdi',
    contactPhone: '+966 50 123 4567',
    contactEmail: 'khalid@abctrading.sa',
    location: 'Riyadh, Saudi Arabia',
    supportTier: 'Tier 1 - 4-hour response',
    technicalNotes: 'Primary domain: ABC.LOCAL (Windows Server 2022). Production SQL Server 2022 instance on 192.168.10.15. Main ERP backup size ~48.2 GB.',
    isActive: true,
    isDeleted: false,
  };

  let clientId: string;
  const existingClient = await prisma.client.findUnique({ where: { code: clientData.code } });
  if (!existingClient) {
    const createdClient = await prisma.client.create({ data: clientData });
    clientId = createdClient.id;
    console.log(`  ✓ Created client: ${clientData.code} - ${clientData.nameEn}`);
  } else {
    clientId = existingClient.id;
    console.log(`  • Client already exists: ${clientData.code}`);
  }

  // 3. Seed Data Collection Records (Module 1 Baseline)
  console.log('Seeding prototype data collection records...');
  
  // Record 1: SAVED & VERIFIED (Disk Replacement)
  const dcRecord1Code = 'DC-2026-0001';
  const existingDc1 = await prisma.dataCollectionRecord.findUnique({ where: { recordCode: dcRecord1Code } });
  if (!existingDc1) {
    await prisma.dataCollectionRecord.create({
      data: {
        recordCode: dcRecord1Code,
        clientId,
        technicianId: seededUsers['tariq'],
        reason: 'Hard disk replacement & system migration',
        externalTicketRef: 'INC-8821',
        recordState: 'SAVED',
        verificationStatus: 'VERIFIED',
        verificationNotes: 'All 2 items verified against source volume. Checksums matched and test SQL restore succeeded.',
        sourceDeviceName: 'CLIENT-PC-01',
        sourceOs: 'Windows 10 Enterprise (Build 19045)',
        sourceDomainOrEnv: 'ABC.LOCAL (Workstation subnet)',
        sourceNotes: 'Drive C: showing SMART bad sectors warning. Data evacuated before physical swap.',
        storageType: 'SHARED_NETWORK',
        destinationDeviceName: 'NAS-SUPPORT-01',
        destinationFolderPath: '\\\\NAS-SUPPORT-01\\ClientBackups\\CL-9042\\DC-2026-0001',
        custodianNameOrTeam: 'IT Support Infrastructure Team',
        generalNotes: 'Safe archive preserved for 90 days per company data retention guideline.',
        revisionCount: 1,
        collectedAt: new Date('2026-11-15T10:30:00+03:00'),
        items: {
          create: [
            {
              itemName: 'SQL Server ERP Database Backup',
              itemType: 'Database Backup (.bak)',
              description: 'Full cold backup of ABC_ERP and transaction logs',
              originalSourcePath: 'D:\\SQLBackups\\ABC_ERP.bak',
              estimatedSizeBytes: BigInt(45311893504), // ~42.2 GB
              estimatedSizeDisplay: '42.2 GB',
              sortOrder: 1,
            },
            {
              itemName: 'Finance Department Shared Documents',
              itemType: 'User Documents & Profiles',
              description: 'Desktop shortcuts, exported Excel ledgers, and outlook archive PST',
              originalSourcePath: 'C:\\Users\\Finance\\Documents',
              estimatedSizeBytes: BigInt(6442450944), // ~6.0 GB
              estimatedSizeDisplay: '6.0 GB',
              sortOrder: 2,
            },
          ],
        },
      },
    });
    console.log(`  ✓ Created Data Collection record: ${dcRecord1Code} (SAVED / VERIFIED)`);
  } else {
    console.log(`  • Data Collection record already exists: ${dcRecord1Code}`);
  }

  // Record 2: DRAFT & NOT_CHECKED (Formatting in progress)
  const dcRecord2Code = 'DC-2026-0002';
  const existingDc2 = await prisma.dataCollectionRecord.findUnique({ where: { recordCode: dcRecord2Code } });
  if (!existingDc2) {
    await prisma.dataCollectionRecord.create({
      data: {
        recordCode: dcRecord2Code,
        clientId,
        technicianId: seededUsers['tariq'],
        reason: 'Workstation formatting & OS upgrade to Windows 11',
        externalTicketRef: 'INC-8894',
        recordState: 'DRAFT',
        verificationStatus: 'NOT_CHECKED',
        verificationNotes: null,
        sourceDeviceName: 'ACCOUNTING-LAPTOP-03',
        sourceOs: 'Windows 10 Pro',
        sourceDomainOrEnv: 'ABC.LOCAL',
        sourceNotes: 'Draft collection record created prior to backing up user workspace.',
        storageType: 'SUPPORT_TEAM_PC',
        destinationDeviceName: 'SUPPORT-PC-02',
        destinationFolderPath: 'D:\\Staging\\CL-9042\\Draft-8894',
        custodianNameOrTeam: 'Tariq Al-Mansoor',
        generalNotes: 'Waiting for technician to finish copying Outlook cache files.',
        revisionCount: 1,
        collectedAt: new Date('2026-11-17T14:15:00+03:00'),
        items: {
          create: [
            {
              itemName: 'Browser Bookmarks & Saved Profiles',
              itemType: 'Application Profile',
              description: 'Chrome and Edge bookmarks and configuration state',
              originalSourcePath: 'C:\\Users\\AccUser\\AppData\\Local\\Google\\Chrome\\User Data',
              estimatedSizeBytes: BigInt(1258291200), // ~1.2 GB
              estimatedSizeDisplay: '1.2 GB',
              sortOrder: 1,
            },
          ],
        },
      },
    });
    console.log(`  ✓ Created Data Collection record: ${dcRecord2Code} (DRAFT / NOT_CHECKED)`);
  } else {
    console.log(`  • Data Collection record already exists: ${dcRecord2Code}`);
  }

  // 4. Seed Checklist Template & Version with Steps
  console.log('Seeding prototype checklist template...');
  const templateCode = 'TPL-DB-101';
  let templateId: string;
  const existingTemplate = await prisma.checklistTemplate.findUnique({ where: { templateCode } });

  if (!existingTemplate) {
    const createdTemplate = await prisma.checklistTemplate.create({
      data: {
        templateCode,
        category: 'Database Operations',
        createdById: seededUsers['david'],
        isArchived: false,
      },
    });
    templateId = createdTemplate.id;
    console.log(`  ✓ Created checklist template: ${templateCode}`);
  } else {
    templateId = existingTemplate.id;
    console.log(`  • Template already exists: ${templateCode}`);
  }

  const existingVersion = await prisma.checklistTemplateVersion.findUnique({
    where: {
      templateId_versionNumber: {
        templateId,
        versionNumber: '1.0',
      },
    },
  });

  if (!existingVersion) {
    const createdVersion = await prisma.checklistTemplateVersion.create({
      data: {
        templateId,
        versionNumber: '1.0',
        title: 'New SQL Server Setup',
        description: 'Standard operating procedure for installing, configuring, and verifying a new Microsoft SQL Server instance.',
        targetEnvironment: 'Windows Server 2022',
        estimatedDurationMinutes: 45,
        status: 'PENDING_APPROVAL',
        isResubmitted: false,
        submittedById: seededUsers['david'],
        submittedAt: new Date('2026-11-18T14:20:00+03:00'),
        steps: {
          create: [
            {
              stepOrder: 1,
              title: 'Check computer requirements',
              instructions: 'Verify hardware specifications: minimum 32GB RAM, dedicated disk volume for SQL data and transaction logs, and confirm Windows Server 2022 updates are installed.',
              isRequired: true,
            },
            {
              stepOrder: 2,
              title: 'Install SQL Server',
              instructions: 'Run official SQL Server installer. Select Database Engine Services, set instance root directories to separate storage drives, and configure Mixed Mode Authentication.',
              isRequired: true,
            },
            {
              stepOrder: 3,
              title: 'Configure the database instance',
              instructions: 'In SQL Server Management Studio, set Max Server Memory limit to 85% of physical RAM, configure TempDB file count to match logical processor cores, and enable TCP/IP protocol on port 1433.',
              isRequired: true,
            },
            {
              stepOrder: 4,
              title: 'Restore the database',
              instructions: 'Restore the latest full client database backup file (.bak) with CHECKSUM. Execute DBCC CHECKDB WITH NO_INFOMSGS to confirm zero corruption.',
              isRequired: true,
            },
            {
              stepOrder: 5,
              title: 'Configure application connection',
              instructions: 'Configure ODBC Data Source (64-bit) on client application servers. Test connectivity with SQL Server authentication and verify Windows Firewall port 1433 inbound rules.',
              isRequired: true,
            },
            {
              stepOrder: 6,
              title: 'Test the system',
              instructions: 'Perform end-to-end login simulation from a client workstation. Run sample report generation and verify transaction commits without locking or timeouts.',
              isRequired: false,
            },
          ],
        },
      },
    });
    console.log(`  ✓ Created checklist version 1.0 with 6 steps (id: ${createdVersion.id})`);
  } else {
    console.log(`  • Version 1.0 already exists for template ${templateCode}`);
  }

  // 5. Seed approved workstation checklist and an in-progress execution (Module 3)
  const workstationCode = 'TPL-WS-102';
  let workstation = await prisma.checklistTemplate.findUnique({ where: { templateCode: workstationCode } });
  if (!workstation) {
    workstation = await prisma.checklistTemplate.create({ data: { templateCode: workstationCode, category: 'Endpoint Setup', createdById: seededUsers['david'], isArchived: false } });
  }
  let workstationVersion = await prisma.checklistTemplateVersion.findUnique({ where: { templateId_versionNumber: { templateId: workstation.id, versionNumber: '1.0' } }, include: { steps: { orderBy: { stepOrder: 'asc' } } } });
  const workstationSteps = [
    { stepOrder: 1, title: 'Inspect workstation hardware', instructions: 'Confirm the device model, asset tag, physical condition, memory, storage, and network adapter.', isRequired: true },
    { stepOrder: 2, title: 'Install and update Windows', instructions: 'Install the approved Windows 11 edition, apply current security updates, and verify activation.', isRequired: true },
    { stepOrder: 3, title: 'Configure endpoint security', instructions: 'Enroll the workstation in endpoint protection, enable the host firewall, and confirm policy status.', isRequired: true },
    { stepOrder: 4, title: 'Join the client domain', instructions: 'Join ABC.LOCAL, verify DNS and time synchronization, then sign in with an authorized test account.', isRequired: true },
    { stepOrder: 5, title: 'Install standard applications and hand over', instructions: 'Install approved productivity and support tools, verify access, record the asset details, and brief the user.', isRequired: true },
  ];
  if (!workstationVersion) {
    workstationVersion = await prisma.checklistTemplateVersion.create({ data: {
      templateId: workstation.id, versionNumber: '1.0', title: 'New Workstation Standard Onboarding',
      description: 'Approved standard onboarding procedure for a client workstation.', targetEnvironment: 'Windows 11 / ABC.LOCAL',
      estimatedDurationMinutes: 60, status: 'APPROVED', reviewedById: seededUsers['david'], reviewedAt: new Date('2026-11-18T11:00:00+03:00'),
      steps: { create: workstationSteps },
    }, include: { steps: { orderBy: { stepOrder: 'asc' } } } });
    console.log(`  ✓ Created approved checklist template: ${workstationCode}`);
  } else {
    if (workstationVersion.status !== 'APPROVED') {
      workstationVersion = await prisma.checklistTemplateVersion.update({ where: { id: workstationVersion.id }, data: { status: 'APPROVED', reviewedById: seededUsers['david'], reviewedAt: new Date('2026-11-18T11:00:00+03:00') }, include: { steps: { orderBy: { stepOrder: 'asc' } } } });
    }
    console.log(`  • Approved checklist template already exists: ${workstationCode}`);
  }

  const sampleExecutionCode = 'EX-2026-WS102';
  const existingSampleExecution = await prisma.checklistExecution.findUnique({ where: { executionCode: sampleExecutionCode } });
  if (!existingSampleExecution) {
    await prisma.checklistExecution.create({ data: {
      executionCode: sampleExecutionCode, clientId, templateVersionId: workstationVersion.id,
      executedById: seededUsers['tariq'], status: 'IN_PROGRESS', startedAt: new Date('2026-11-19T09:00:00+03:00'),
      executionSteps: { create: workstationVersion.steps.map((step, index) => ({
        templateStepId: step.id, stepOrder: step.stepOrder, titleSnapshot: step.title,
        instructionsSnapshot: step.instructions, isRequiredSnapshot: step.isRequired,
        status: index === 0 ? 'COMPLETED' : 'PENDING', ...(index === 0 ? { completedAt: new Date('2026-11-19T09:20:00+03:00') } : {}),
      })) },
    } });
    console.log(`  ✓ Created in-progress checklist execution: ${sampleExecutionCode}`);
  } else {
    console.log(`  • Sample checklist execution already exists: ${sampleExecutionCode}`);
  }

  // 6. Seed Credentials for Client ABC Trading (Module 2)
  console.log('Seeding prototype credentials for Client ABC Trading...');

  const credentialSeeds = [
    {
      systemName: 'SQL Server Production Instance',
      username: 'sa_svc_erp',
      password: 'DevSql#2026!Abc',
      serverOrUrl: '10.10.20.15\\SQLPROD,1433',
      purpose: 'ERP database administration',
      additionalNotes: 'Service account used by ERP application to connect to production SQL instance. Rotate every 90 days.',
    },
    {
      systemName: 'Primary Domain Controller (RDP)',
      username: 'ABC\\it-admin',
      password: 'DevDom#2026!Abc',
      serverOrUrl: 'DC01.ABC.LOCAL',
      purpose: 'Active Directory and DNS management',
      additionalNotes: 'RDP access to primary domain controller. Requires VPN. Use only for AD/DNS administrative tasks.',
    },
    {
      systemName: 'Office NAS Backup Share',
      username: 'backup_agent',
      password: 'DevNas#2026!Abc',
      serverOrUrl: '\\\\NAS-SUPPORT-01\\ClientBackups',
      purpose: 'Automated nightly backup target',
      additionalNotes: 'Service account for the nightly backup agent job. Read/write to ClientBackups share only.',
    },
  ];

  for (const cred of credentialSeeds) {
    // Check by systemName + clientId to allow idempotent re-seeding
    const existing = await prisma.clientCredential.findFirst({
      where: { clientId, systemName: cred.systemName, isDeleted: false },
      select: { id: true },
    });

    if (!existing) {
      const { encryptedPassword, encryptionIv, encryptionAuthTag, keyVersion } =
        encryptSecret(cred.password);

      await prisma.clientCredential.create({
        data: {
          clientId,
          systemName: cred.systemName,
          username: cred.username,
          encryptedPassword,
          encryptionIv,
          encryptionAuthTag,
          keyVersion,
          serverOrUrl: cred.serverOrUrl,
          purpose: cred.purpose,
          additionalNotes: cred.additionalNotes ?? null,
          createdById: seededUsers['admin'],
          updatedById: seededUsers['admin'],
        },
      });
      console.log(`  ✓ Created credential: ${cred.systemName}`);
    } else {
      console.log(`  • Credential already exists: ${cred.systemName}`);
    }
  }

  console.log('\n✅ Database seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
