import prisma from '../lib/prisma';

interface RequestResourceRequest {
  eventId: string;
  resourceType: string;  // "food", "equipment", "facility", "itc_support", "hostel"
  resourceName: string;  // Specific resource name
  isMandatory: boolean;  // Is this resource mandatory?
  quantity: number;
  userId: string;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId, resourceType, resourceName, isMandatory, quantity, userId } =
      req.body as RequestResourceRequest;

    if (!eventId || !resourceType || !resourceName || !userId || quantity === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify user exists and is EventCoordinator
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    if (user.role !== 'EventCoordinator') {
      return res.status(403).json({ error: 'Only Event Coordinators can request resources' });
    }

    // Verify event exists and belongs to user
    const event = await prisma.event.findUnique({
      where: { id: eventId },
      include: {
        resourceRequests: true,
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.createdById !== userId) {
      return res.status(403).json({ error: 'You can only request resources for your own events' });
    }

    // Cannot request resources for rejected or completed events
    if (event.status === 'REJECTED' || event.status === 'MODIFICATION_REJECTED') {
      return res.status(400).json({
        error: 'Cannot request resources for a rejected event. Modify the event first and resubmit.',
      });
    }

    if (event.status === 'RUNNING' || event.status === 'COMPLETED') {
      return res.status(400).json({
        error: 'Cannot request resources for events that are already running or completed',
      });
    }

    // Check if duplicate resource request exists
    const existingRequest = event.resourceRequests.find(
      (rr: any) => rr.resourceType === resourceType && rr.resourceName === resourceName
    );

    if (existingRequest) {
      return res.status(400).json({
        error: `Resource request for ${resourceName} already exists for this event`,
      });
    }

    // Create resource request
    const resourceRequest = await prisma.resourceRequest.create({
      data: {
        eventId,
        resourceType,
        resourceName,
        isMandatory: isMandatory ?? false,
        quantity: Math.max(1, parseInt(quantity.toString())),
        status: 'PENDING',
      },
    });

    res.status(201).json({
      success: true,
      resourceRequest,
      message: `Resource request for "${resourceName}" (${quantity} ${resourceType}) created successfully`,
      isMandatory: resourceRequest.isMandatory ? '(Mandatory)' : '(Optional)',
    });
  } catch (error) {
    console.error('Error requesting resource:', error);
    res.status(500).json({ error: 'Failed to request resource' });
  }
}
