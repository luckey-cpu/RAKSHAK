import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hasRequiredRole } from '@/lib/auth';
import {
  assignRescueTask,
  createRescueTask,
  getRescueTasks,
  updateRescueTaskStatus
} from '@/lib/rakshak2-store';
import { sanitizeText } from '@/lib/security';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city') || undefined;
    const tasks = getRescueTasks(city);
    return NextResponse.json({ success: true, data: tasks });
  } catch (error) {
    console.error('API Tasks GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load rescue tasks' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!hasRequiredRole(session, ['coordinator', 'admin'])) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: only authorized coordinators or admins can create tasks.' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const title = sanitizeText(body.title, 180);
    const description = sanitizeText(body.description, 800);
    const category = sanitizeText(body.category, 80) || 'Community Relief';
    const city = sanitizeText(body.city, 80) || 'Jaipur';
    const address = sanitizeText(body.address, 200);

    if (!title || !description || !address) {
      return NextResponse.json(
        { success: false, error: 'title, description, and address are required.' },
        { status: 400 }
      );
    }

    const riskLevel = ['low', 'medium', 'high_restricted'].includes(body.riskLevel)
      ? body.riskLevel
      : 'low';

    const task = createRescueTask({
      title,
      description,
      category,
      city,
      address,
      riskLevel,
      requiredSkills: Array.isArray(body.requiredSkills)
        ? body.requiredSkills.map((s: unknown) => sanitizeText(s, 60)).filter(Boolean)
        : []
    });

    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error) {
    console.error('API Tasks POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create task' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const taskId = sanitizeText(body.taskId, 60);

    if (body.volunteerId) {
      if (!hasRequiredRole(session, ['coordinator', 'admin'])) {
        return NextResponse.json(
          { success: false, error: 'Forbidden: only authorized Response Coordinators or Admins can assign tasks.' },
          { status: 403 }
        );
      }

      const result = assignRescueTask(taskId, sanitizeText(body.volunteerId, 60), session.name);
      if (result.error) {
        return NextResponse.json({ success: false, error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, data: result.task });
    }

    if (body.status && ['Open', 'Assigned', 'In Progress', 'Completed'].includes(body.status)) {
      if (!hasRequiredRole(session, ['coordinator', 'admin', 'volunteer'])) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
      const updated = updateRescueTaskStatus(taskId, body.status);
      if (!updated) {
        return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Invalid task update payload' }, { status: 400 });
  } catch (error) {
    console.error('API Tasks PATCH error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update task' }, { status: 500 });
  }
}
