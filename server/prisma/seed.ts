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

  // 7. Seed Client Network Paths (linked to CL-9042)
  console.log('Seeding prototype client network paths...');
  const networkPathsSeed = [
    {
      title: 'ERP Shared Database Backups',
      path: '\\\\NAS-SUPPORT-01\\ClientBackups\\CL-9042',
      description: 'Primary network share for automated daily SQL backups and disaster recovery images',
      pathType: 'UNC',
      username: 'backup_agent',
      isActive: true,
    },
    {
      title: 'Finance Department Staging Volume',
      path: '\\\\FILESRV-01\\FinanceShare\\Staging',
      description: 'Departmental network folder for monthly ledger exports and audited tax documents',
      pathType: 'UNC',
      username: 'ABC\\FinanceLead',
      isActive: true,
    },
    {
      title: 'Application Installers Repository',
      path: '\\\\NAS-SUPPORT-01\\Software\\ApprovedDeployments',
      description: 'Local repository of pre-configured client setup packages and drivers',
      pathType: 'UNC',
      username: null,
      isActive: true,
    },
  ];

  for (const np of networkPathsSeed) {
    const existing = await prisma.clientNetworkPath.findFirst({
      where: { clientId, title: np.title },
    });
    if (!existing) {
      await prisma.clientNetworkPath.create({
        data: {
          clientId,
          title: np.title,
          path: np.path,
          description: np.description,
          pathType: np.pathType,
          username: np.username,
          isActive: np.isActive,
        },
      });
      console.log(`  ✓ Created network path: ${np.title}`);
    } else {
      console.log(`  • Network path already exists: ${np.title}`);
    }
  }

  // 8. Seed Knowledge Articles (Technical Knowledge Center: Guides & Articles)
  console.log('Seeding prototype knowledge articles...');
  const knowledgeArticlesSeed = [
    {
      entryCode: 'KB-1001',
      entryType: 'GUIDE_ARTICLE',
      category: 'Database Administration',
      title: 'Microsoft SQL Server 2022 Installation and Standard Hardening',
      summary: 'Comprehensive guide for installing SQL Server 2022 Enterprise on Windows Server with standard storage layout, memory limits, and service accounts.',
      bodyMarkdown: `## Overview
This SOP details the installation and hardening standards for SQL Server 2022 on all client environments.

### 1. Storage Configuration
Ensure TempDB is allocated on a dedicated fast storage volume. Allocate at least 8 equal-sized data files matching logical CPU core counts up to 8.

### 2. Service Accounts
- Database Engine: Use dedicated gMSA or domain service account (e.g., \`sa_svc_sql\`).
- SQL Server Agent: Configure dedicated non-administrative service account.

### 3. Memory & Network Configuration
- Set Max Server Memory to 85% of total physical host RAM to avoid OS page starvation.
- Enable TCP/IP protocol in SQL Server Configuration Manager and bind explicitly to port 1433.
- Test connectivity from application subnet using PowerShell \`Test-NetConnection -Port 1433\`.`,
      affectedSystem: 'Microsoft SQL Server 2022',
      status: 'PUBLISHED',
      authorId: seededUsers['david'],
      reviewedById: seededUsers['david'],
      tags: ['sql-server', 'hardening', 'installation'],
    },
    {
      entryCode: 'KB-1002',
      entryType: 'GUIDE_ARTICLE',
      category: 'Endpoint Deployment',
      title: 'Client Workstation Windows 11 Staging & Domain Join Standard',
      summary: 'Standard operating procedure for provisioning Windows 11 Enterprise workstations, joining ABC.LOCAL domain, and applying baseline BitLocker encryption.',
      bodyMarkdown: `## Staging Preparation
1. Verify TPM 2.0 and UEFI Secure Boot are enabled in BIOS.
2. Install corporate Windows 11 Enterprise image from approved USB media.
3. Configure primary local administrator account with standard temporary key.

## Domain Join Steps
1. Assign host to Provisioning VLAN (192.168.10.0/24).
2. Set DNS servers to Primary Domain Controller (10.10.20.10).
3. Join domain \`ABC.LOCAL\` using authorized technician credential.
4. Reboot and verify Group Policy application with \`gpresult /r\`.`,
      affectedSystem: 'Windows 11 Enterprise',
      status: 'PUBLISHED',
      authorId: seededUsers['tariq'],
      reviewedById: seededUsers['david'],
      tags: ['windows-11', 'domain-join', 'bitlocker'],
    },
  ];

  for (const art of knowledgeArticlesSeed) {
    const existing = await prisma.knowledgeEntry.findUnique({
      where: { entryCode: art.entryCode },
    });
    if (!existing) {
      const created = await prisma.knowledgeEntry.create({
        data: {
          entryCode: art.entryCode,
          entryType: art.entryType,
          category: art.category,
          title: art.title,
          summary: art.summary,
          bodyMarkdown: art.bodyMarkdown,
          affectedSystem: art.affectedSystem,
          status: art.status,
          authorId: art.authorId,
          reviewedById: art.reviewedById,
        },
      });
      for (const t of art.tags) {
        const tag = await prisma.tag.upsert({
          where: { slug: t },
          create: { nameEn: t, nameAr: t, slug: t },
          update: {},
        });
        await prisma.knowledgeEntryTag.create({
          data: { knowledgeEntryId: created.id, tagId: tag.id },
        }).catch(() => {});
      }
      console.log(`  ✓ Created knowledge article: ${art.entryCode} - ${art.title}`);
    } else {
      console.log(`  • Knowledge article already exists: ${art.entryCode}`);
    }
  }

  // 9. Seed Troubleshooting Issues (Technical Knowledge Center: Problems & Solutions)
  console.log('Seeding prototype troubleshooting issues...');
  const troubleshootingSeed = [
    {
      entryCode: 'PRB-2001',
      entryType: 'PROBLEM_SOLUTION',
      category: 'Database Connectivity',
      title: 'SQL Server Connection Error 10054 / TCP Connection Forcefully Closed',
      summary: 'Resolves intermittent client disconnections when application server establishes TLS connection to SQL Server.',
      symptoms: 'A transport-level error has occurred when receiving results from the server. (provider: TCP Provider, error: 0 - An existing connection was forcibly closed by the remote host). Client applications log timeout exception after 30 seconds.',
      possibleCauses: 'TLS 1.2 cipher suite mismatch between Windows Server 2022 and legacy client ODBC driver, or TCP Chimney Offload resetting stale keep-alive sockets.',
      diagnosticSteps: '1. Check Windows System event log for Schannel event ID 36871.\n2. Verify TLS 1.2 client and server protocols in registry under HKLM\\SYSTEM\\CurrentControlSet\\Control\\SecurityProviders\\SCHANNEL\\Protocols.\n3. Test port with PowerShell: Test-NetConnection -ComputerName 10.10.20.15 -Port 1433.',
      resolutionSteps: '1. Upgrade client machine to Microsoft ODBC Driver 18 for SQL Server.\n2. In ODBC connection string, specify Encrypt=Optional or TrustServerCertificate=True if certificate validation is handled internally.\n3. Run netsh int tcp set global chimney=disabled on the database server.\n4. Restart SQL Server instance during maintenance window.',
      affectedSystem: 'SQL Server 2022 / ODBC 18',
      status: 'PUBLISHED',
      authorId: seededUsers['david'],
      reviewedById: seededUsers['david'],
      tags: ['sql-server', 'network', 'tls', 'connectivity'],
    },
    {
      entryCode: 'PRB-2002',
      entryType: 'PROBLEM_SOLUTION',
      category: 'Email & Productivity',
      title: 'Outlook OST File Synchronization Failure After Mailbox Migration',
      summary: 'Fixes persistent 0x8004010F error when Outlook client cannot synchronize cached offline folders after hybrid Exchange migration.',
      symptoms: 'Error 0x8004010F: The operation failed. An object cannot be found. Outlook status bar displays "Disconnected" or "Need Password" repeatedly.',
      possibleCauses: 'Corrupted local offline cache (.ost) referencing obsolete on-premise Exchange GUID, or outdated autodiscover SCP record in Active Directory.',
      diagnosticSteps: '1. Hold Ctrl and right-click Outlook system tray icon; select "Test E-mail AutoConfiguration".\n2. Inspect %LOCALAPPDATA%\\Microsoft\\Outlook folder for oversized or locked .ost files.',
      resolutionSteps: '1. Completely exit Outlook and ensure OUTLOOK.EXE process is terminated.\n2. Navigate to %LOCALAPPDATA%\\Microsoft\\Outlook and rename user.ost to user.ost.old.\n3. Open Control Panel > Mail > Show Profiles, create a new profile named "Office365".\n4. Re-authenticate via Modern Authentication prompt and allow initial mailbox sync over wired connection.',
      affectedSystem: 'Microsoft 365 / Outlook 2021',
      status: 'PUBLISHED',
      authorId: seededUsers['tariq'],
      reviewedById: seededUsers['david'],
      tags: ['outlook', 'email', 'cache', 'office'],
    },
  ];

  for (const prb of troubleshootingSeed) {
    const existing = await prisma.knowledgeEntry.findUnique({
      where: { entryCode: prb.entryCode },
    });
    if (!existing) {
      const created = await prisma.knowledgeEntry.create({
        data: {
          entryCode: prb.entryCode,
          entryType: prb.entryType,
          category: prb.category,
          title: prb.title,
          summary: prb.summary,
          symptoms: prb.symptoms,
          possibleCauses: prb.possibleCauses,
          diagnosticSteps: prb.diagnosticSteps,
          resolutionSteps: prb.resolutionSteps,
          affectedSystem: prb.affectedSystem,
          status: prb.status,
          authorId: prb.authorId,
          reviewedById: prb.reviewedById,
        },
      });
      for (const t of prb.tags) {
        const tag = await prisma.tag.upsert({
          where: { slug: t },
          create: { nameEn: t, nameAr: t, slug: t },
          update: {},
        });
        await prisma.knowledgeEntryTag.create({
          data: { knowledgeEntryId: created.id, tagId: tag.id },
        }).catch(() => {});
      }
      console.log(`  ✓ Created troubleshooting issue: ${prb.entryCode} - ${prb.title}`);
    } else {
      console.log(`  • Troubleshooting issue already exists: ${prb.entryCode}`);
    }
  }

  // 10. Seed Software & Tools
  console.log('Seeding prototype software items & tools...');
  const softwareSeed = [
    {
      name: 'SQL Server Management Studio (SSMS)',
      category: 'Database Utilities',
      version: 'v20.2',
      vendor: 'Microsoft Corporation',
      downloadLocation: '\\\\NAS-SUPPORT-01\\Software\\DB\\SSMS-Setup-ENU-20.2.exe',
      installNotes: 'Silent unattended switch: SSMS-Setup-ENU.exe /Install /Passive /NoRestart. Requires .NET Desktop Runtime 8.0.',
      purpose: 'Approved integrated management client for SQL Server 2017-2022 instances, query profiling, and backup verification.',
    },
    {
      name: 'Wireshark Network Protocol Analyzer',
      category: 'Network Diagnostics',
      version: '4.2.4 (x64)',
      vendor: 'Wireshark Foundation',
      downloadLocation: '\\\\NAS-SUPPORT-01\\Software\\Network\\Wireshark-win64-4.2.4.exe',
      installNotes: 'Includes Npcap 1.79. Ensure "Restrict Npcap driver access to Administrators only" checkbox is checked.',
      purpose: 'Packet analysis utility for diagnosing client/server TCP handshake latency, TLS negotiation errors, and DNS drops.',
    },
    {
      name: '7-Zip Enterprise Archiver',
      category: 'File Utilities',
      version: '24.09 (MSI)',
      vendor: 'Igor Pavlov',
      downloadLocation: '\\\\NAS-SUPPORT-01\\Software\\Tools\\7z2409-x64.msi',
      installNotes: 'Silent deployment command: msiexec /i 7z2409-x64.msi /qn ALLUSERS=1.',
      purpose: 'High compression ratio file archiver used by technicians to consolidate and compress client data collection archives.',
    },
  ];

  for (const sw of softwareSeed) {
    const existing = await prisma.softwareItem.findFirst({
      where: { name: sw.name, isDeleted: false },
    });
    if (!existing) {
      await prisma.softwareItem.create({ data: sw });
      console.log(`  ✓ Created software item: ${sw.name} (${sw.version})`);
    } else {
      console.log(`  • Software item already exists: ${sw.name}`);
    }
  }

  // 11. Seed SQL Snippets
  console.log('Seeding prototype SQL snippets...');
  const sqlSnippetsSeed = [
    {
      title: 'Check Database Physical Integrity & Allocation (DBCC CHECKDB)',
      category: 'Health & Diagnostics',
      description: 'Executes physical-only consistency checks on client database files with minimal CPU and I/O overhead.',
      targetSystem: 'Microsoft SQL Server 2017 - 2022',
      riskLevel: 'LOW',
      sqlCode: `DBCC CHECKDB (N'ABC_ERP') WITH PHYSICAL_ONLY, NO_INFOMSGS, ALL_ERRORMSGS;`,
      parametersAndPrecautions: 'Replace ABC_ERP with target client database name. Safe to execute during business hours; PHYSICAL_ONLY skips intensive logical validation.',
    },
    {
      title: 'Identify Active Blocked Sessions and Locking Heads',
      category: 'Performance Tuning',
      description: 'Queries dynamic management views to locate blocked queries, wait types, execution duration, and root blocking SPIDs.',
      targetSystem: 'Microsoft SQL Server (All Versions)',
      riskLevel: 'LOW',
      sqlCode: `SELECT
    r.session_id,
    r.status,
    r.blocking_session_id AS blocked_by,
    r.wait_type,
    r.wait_time / 1000 AS wait_time_sec,
    r.cpu_time,
    r.total_elapsed_time / 1000 AS elapsed_sec,
    SUBSTRING(t.text, (r.statement_start_offset/2)+1,
        (((CASE r.statement_end_offset
            WHEN -1 THEN DATALENGTH(t.text)
            ELSE r.statement_end_offset
        END) - r.statement_start_offset)/2) + 1) AS active_statement
FROM sys.dm_exec_requests r
CROSS APPLY sys.dm_exec_sql_text(r.sql_handle) t
WHERE r.session_id > 50
ORDER BY r.total_elapsed_time DESC;`,
      parametersAndPrecautions: 'Read-only DMV query. Safe to run anytime. Filter sessions where blocked_by <> 0 to track the root blocking lead.',
    },
    {
      title: 'Online Rebuild of Fragmented Table Indexes',
      category: 'Database Maintenance',
      description: 'Rebuilds high fragmentation table indexes with ONLINE=ON to ensure zero user downtime during working periods.',
      targetSystem: 'SQL Server Enterprise / Standard 2019+',
      riskLevel: 'MEDIUM',
      sqlCode: `ALTER INDEX ALL ON [dbo].[Transactions]
REBUILD WITH (
    FILLFACTOR = 90,
    ONLINE = ON (WAIT_AT_LOW_PRIORITY (MAX_DURATION = 5 MINUTES, ABORT_AFTER_WAIT = SELF)),
    SORT_IN_TEMPDB = ON
);`,
      parametersAndPrecautions: 'Ensure database transaction log drive has sufficient headroom (at least 2x the table size). Requires SQL Server Enterprise or Standard edition.',
    },
  ];

  for (const snip of sqlSnippetsSeed) {
    const existing = await prisma.sqlSnippet.findFirst({
      where: { title: snip.title, isDeleted: false },
    });
    if (!existing) {
      await prisma.sqlSnippet.create({ data: snip });
      console.log(`  ✓ Created SQL snippet: ${snip.title} [${snip.riskLevel}]`);
    } else {
      console.log(`  • SQL snippet already exists: ${snip.title}`);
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
