import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { timingSafeEqual } from 'crypto';
import { supabase } from '@/lib/supabase';

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function isSafeUrl(value: unknown): boolean {
  if (value === null || value === undefined || value === '' || value === '#') {
    return true;
  }
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const { id, pin } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Falta el ID de la herramienta' }, { status: 400 });
    }

    const { data: tool, error } = await supabase
      .from('tools')
      .select('edit_pin')
      .eq('id', id)
      .single();

    if (error || !tool) {
      return NextResponse.json({ error: 'Herramienta no encontrada' }, { status: 404 });
    }

    // Si la herramienta no tiene PIN registrado, se permite el acceso libre (o para setear uno nuevo)
    if (!tool.edit_pin) {
      return NextResponse.json({ success: true, isNewPinNeeded: true });
    }

    if (safeCompare(String(tool.edit_pin), String(pin ?? ''))) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error interno del servidor';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, pin, name, description, category, author, team, file_url, image_url, docs_url } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Falta el ID de la herramienta' }, { status: 400 });
    }

    if (!isSafeUrl(file_url) || !isSafeUrl(image_url) || !isSafeUrl(docs_url)) {
      return NextResponse.json({ error: 'URL no permitida' }, { status: 400 });
    }

    // Obtener la herramienta para verificar el PIN
    const { data: tool, error: fetchError } = await supabase
      .from('tools')
      .select('edit_pin')
      .eq('id', id)
      .single();

    if (fetchError || !tool) {
      return NextResponse.json({ error: 'Herramienta no encontrada' }, { status: 404 });
    }

    // Si la herramienta tiene un PIN registrado en la base de datos, validar que coincida.
    if (tool.edit_pin && !safeCompare(String(tool.edit_pin), String(pin ?? ''))) {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    // Construir campos a actualizar
    const updateData: Record<string, unknown> = {
      name,
      description,
      category,
      author,
      team,
      file_url,
      image_url,
      docs_url,
    };

    // Si la herramienta no tenía un PIN y se provee uno nuevo, se guarda.
    if (!tool.edit_pin && pin) {
      updateData.edit_pin = pin;
    }

    const { error: updateError } = await supabase
      .from('tools')
      .update(updateData)
      .eq('id', id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error interno del servidor';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
