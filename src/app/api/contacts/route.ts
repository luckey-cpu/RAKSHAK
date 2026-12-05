import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { addTrustedContact, deleteTrustedContact, getTrustedContacts } from '@/lib/rakshak2-store';
import { sanitizePhone, sanitizeText } from '@/lib/security';

const GUEST_USER_ID = 'usr-cit-1';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const userId = session?.id || GUEST_USER_ID;

  try {
    const contacts = getTrustedContacts(userId);
    return NextResponse.json({ success: true, data: contacts });
  } catch (error) {
    console.error('API Contacts GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load contacts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const userId = session?.id || GUEST_USER_ID;

  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 100);
    const phone = sanitizePhone(body.phone);
    const relationship = sanitizeText(body.relationship, 60) || 'Family';

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Contact name and phone number are required.' },
        { status: 400 }
      );
    }

    const contact = addTrustedContact({
      userId,
      name,
      phone,
      relationship,
      email: sanitizeText(body.email, 140) || undefined,
      notifyBySms: body.notifyBySms !== false,
      notifyByWhatsapp: body.notifyByWhatsapp !== false
    });

    return NextResponse.json({ success: true, data: contact }, { status: 201 });
  } catch (error) {
    console.error('API Contacts POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to save contact' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const userId = session?.id || GUEST_USER_ID;

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Contact id is required.' }, { status: 400 });
    }
    const deleted = deleteTrustedContact(userId, id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Contact not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('API Contacts DELETE error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete contact' }, { status: 500 });
  }
}
