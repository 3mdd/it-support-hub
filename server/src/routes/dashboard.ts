import { Router, Request, Response } from 'express';
import { prisma } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

export const dashboardRouter = Router();

/**
 * GET /api/dashboard/summary
 * Live counts from Microsoft SQL Server and latest 10 audit logs
 */
dashboardRouter.get('/summary', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const [
      activeClientsCount,
      dataCollectionsCount,
      storedCredentialsCount,
      networkPathsCount,
      checklistTemplateCounts,
      inProgressExecutionsCount,
      completedExecutionsCount,
      knowledgeArticlesCount,
      troubleshootingIssuesCount,
      softwareToolsCount,
      sqlSnippetsCount,
      recentAuditLogs,
    ] = await Promise.all([
      // 1. Clients
      prisma.client.count({
        where: { isDeleted: false, isActive: true },
      }),
      // 2. Data Collections
      prisma.dataCollectionRecord.count(),
      // 3. Stored Credentials
      prisma.clientCredential.count({
        where: { isDeleted: false },
      }),
      // 4. Network Paths
      prisma.clientNetworkPath.count({
        where: { isActive: true },
      }),
      // 5. Distinct active templates, using the same version ordering as /checklists/templates
      prisma.checklistTemplate.findMany({
        where: { isArchived: false },
        select: {
          versions: {
            orderBy: [{ createdAt: 'desc' }, { versionNumber: 'desc' }],
            take: 1,
            select: { status: true },
          },
        },
      }).then((templates) => ({
        approved: templates.filter((template) =>
          ['APPROVED', 'PUBLISHED'].includes(template.versions[0]?.status || ''),
        ).length,
        pending: templates.filter((template) => template.versions[0]?.status === 'PENDING_APPROVAL').length,
      })),
      // 7. In-Progress Checklist Executions
      prisma.checklistExecution.count({
        where: { status: 'IN_PROGRESS' },
      }),
      // 8. Completed Checklist Executions
      prisma.checklistExecution.count({
        where: { status: 'COMPLETED' },
      }),
      // 9. Knowledge Articles (Guides & Articles)
      prisma.knowledgeEntry.count({
        where: { entryType: 'GUIDE_ARTICLE', isDeleted: false },
      }),
      // 10. Troubleshooting Issues (Problems & Solutions)
      prisma.knowledgeEntry.count({
        where: { entryType: 'PROBLEM_SOLUTION', isDeleted: false },
      }),
      // 11. Software & Tools
      prisma.softwareItem.count({
        where: { isDeleted: false },
      }),
      // 12. SQL Snippets
      prisma.sqlSnippet.count({
        where: { isDeleted: false },
      }),
      // 13. Latest 10 Audit Logs
      prisma.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          action: true,
          entityType: true,
          entityId: true,
          details: true,
          createdAt: true,
          ipAddress: true,
          user: {
            select: {
              id: true,
              username: true,
              fullNameEn: true,
              fullNameAr: true,
              role: true,
            },
          },
          client: {
            select: {
              id: true,
              code: true,
              nameEn: true,
              nameAr: true,
            },
          },
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        counts: {
          activeClients: activeClientsCount,
          dataCollections: dataCollectionsCount,
          storedCredentials: storedCredentialsCount,
          networkPaths: networkPathsCount,
          approvedChecklists: checklistTemplateCounts.approved,
          pendingApprovalChecklists: checklistTemplateCounts.pending,
          inProgressExecutions: inProgressExecutionsCount,
          completedExecutions: completedExecutionsCount,
          knowledgeArticles: knowledgeArticlesCount,
          troubleshootingIssues: troubleshootingIssuesCount,
          softwareTools: softwareToolsCount,
          sqlSnippets: sqlSnippetsCount,
        },
        recentAuditLogs: recentAuditLogs.map((log) => ({
          ...log,
          // Parse JSON details string if valid JSON for cleaner consumption
          detailsParsed: (() => {
            if (!log.details) return null;
            try {
              return JSON.parse(log.details);
            } catch {
              return log.details;
            }
          })(),
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({
      success: false,
      error: 'DASHBOARD_ERROR',
      message: 'Failed to retrieve dashboard summary data.',
    });
  }
});
