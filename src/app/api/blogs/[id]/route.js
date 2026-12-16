import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { requireAdmin } from '@/lib/requireAdmin';
import { NextResponse } from 'next/server';
import { notifySearchEngines } from '@/lib/indexnow';

// GET /api/blogs/:id — Fetch a single blog (for the edit form)
export async function GET(request, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }
    return NextResponse.json(blog);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// PUT /api/blogs/:id — Update a blog
export async function PUT(request, { params }) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ message: 'Admin login required' }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const blog = await Blog.findById(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }
    const before = { slug: blog.slug, isPublished: blog.isPublished };

    Object.keys(body).forEach((key) => {
      blog[key] = body[key];
    });
    await blog.save();

    if (blog.isPublished || before.isPublished) notifySearchEngines([`/blog/${blog.slug}`, `/blog/${before.slug}`, '/blog']);
    return NextResponse.json(blog);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// DELETE /api/blogs/:id — Delete a blog
export async function DELETE(request, { params }) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ message: 'Admin login required' }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) {
      return NextResponse.json({ message: 'Blog not found' }, { status: 404 });
    }
    if (blog.isPublished) notifySearchEngines([`/blog/${blog.slug}`, '/blog']);
    return NextResponse.json({ message: 'Blog deleted' });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
