import prisma from '../lib/prisma';

interface ManageResourceRequest {
  userId?: string;
  action: 'create' | 'update' | 'delete' | 'toggle_maintenance';
  resourceId?: string;
  name?: string;
  type?: string;
  description?: string;
  totalCapacity?: number;
  isUnderMaintenance?: boolean;
}

export default async function handler(req: any, res: any) {
  // GET: List all resources
  if (req.method === 'GET') {
    try {
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      // Verify user exists and is AdminITC
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(403).json({ error: 'User not found' });
      }

      if (user.role !== 'AdminITC') {
        return res.status(403).json({ error: 'Only AdminITC can view resources' });
      }

      const resources = await prisma.resource.findMany({
        include: {
          allocations: true,
        },
      });

      res.status(200).json({
        success: true,
        count: resources.length,
        resources,
      });
    } catch (error) {
      console.error('Error fetching resources:', error);
      res.status(500).json({ error: 'Failed to fetch resources' });
    }
  }
  // POST: Create, update, or toggle maintenance
  else if (req.method === 'POST') {
    try {
      const { userId, action, resourceId, name, type, description, totalCapacity, isUnderMaintenance } =
        req.body as ManageResourceRequest;

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      // Verify user exists and is AdminITC
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(403).json({ error: 'User not found' });
      }

      if (user.role !== 'AdminITC') {
        return res.status(403).json({ error: 'Only AdminITC can manage resources' });
      }

      if (!action) {
        return res.status(400).json({ error: 'action is required (create|update|delete|toggle_maintenance)' });
      }

      if (action === 'create') {
        if (!name || !type || !totalCapacity) {
          return res.status(400).json({
            error: 'name, type, and totalCapacity are required for creating resource',
          });
        }

        const resource = await prisma.resource.create({
          data: {
            name,
            type,
            description,
            totalCapacity: parseInt(totalCapacity.toString()),
            isUnderMaintenance: false,
          },
        });

        return res.status(201).json({
          success: true,
          resource,
          message: 'Resource created successfully',
        });
      } else if (action === 'update') {
        if (!resourceId) {
          return res.status(400).json({ error: 'resourceId is required for update' });
        }

        // Verify resource exists
        const existingResource = await prisma.resource.findUnique({
          where: { id: resourceId },
        });

        if (!existingResource) {
          return res.status(404).json({ error: 'Resource not found' });
        }

        const resource = await prisma.resource.update({
          where: { id: resourceId },
          data: {
            ...(name && { name }),
            ...(type && { type }),
            ...(description !== undefined && { description }),
            ...(totalCapacity && { totalCapacity: parseInt(totalCapacity.toString()) }),
            ...(isUnderMaintenance !== undefined && { isUnderMaintenance }),
          },
        });

        return res.status(200).json({
          success: true,
          resource,
          message: 'Resource updated successfully',
        });
      } else if (action === 'toggle_maintenance') {
        if (!resourceId) {
          return res.status(400).json({ error: 'resourceId is required for toggle_maintenance' });
        }

        const resource = await prisma.resource.findUnique({
          where: { id: resourceId },
        });

        if (!resource) {
          return res.status(404).json({ error: 'Resource not found' });
        }

        const updated = await prisma.resource.update({
          where: { id: resourceId },
          data: { isUnderMaintenance: !resource.isUnderMaintenance },
        });

        return res.status(200).json({
          success: true,
          resource: updated,
          message: `Resource marked as ${updated.isUnderMaintenance ? 'under maintenance' : 'available'}`,
        });
      } else {
        return res.status(400).json({
          error: 'Invalid action. Must be one of: create, update, delete, toggle_maintenance',
        });
      }
    } catch (error) {
      console.error('Error managing resource:', error);
      res.status(500).json({ error: 'Failed to manage resource' });
    }
  }
  // DELETE: Delete resource
  else if (req.method === 'DELETE') {
    try {
      const { userId, resourceId } = req.body as ManageResourceRequest;

      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      if (!resourceId) {
        return res.status(400).json({ error: 'resourceId is required' });
      }

      // Verify user exists and is AdminITC
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        return res.status(403).json({ error: 'User not found' });
      }

      if (user.role !== 'AdminITC') {
        return res.status(403).json({ error: 'Only AdminITC can delete resources' });
      }

      // Verify resource exists
      const resource = await prisma.resource.findUnique({
        where: { id: resourceId },
      });

      if (!resource) {
        return res.status(404).json({ error: 'Resource not found' });
      }

      // Check if resource is allocated
      const allocations = await prisma.resourceAllocation.findMany({
        where: { resourceId, status: 'ALLOCATED' },
      });

      if (allocations.length > 0) {
        return res.status(400).json({
          error: `Cannot delete resource with active allocations (${allocations.length} allocated)`,
        });
      }

      await prisma.resource.delete({
        where: { id: resourceId },
      });

      return res.status(200).json({
        success: true,
        message: 'Resource deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting resource:', error);
      res.status(500).json({ error: 'Failed to delete resource' });
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}
