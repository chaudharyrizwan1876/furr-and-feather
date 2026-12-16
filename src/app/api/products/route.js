import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';
import { requireAdmin } from '@/lib/requireAdmin';
import { NextResponse } from 'next/server';
import { notifySearchEngines } from '@/lib/indexnow';
import { categoryUrl } from '@/lib/categories';

// GET /api/products — Fetch all products (with filters)
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const brand = searchParams.get('brand');
    const search = searchParams.get('search');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort');
    const isAdmin = searchParams.get('admin');

    let filter = isAdmin ? {} : { isActive: true };

    if (category) {
      if (category === 'Cat & Dog Medicines') {
        filter.category = { $in: ['Cat & Dog Medicines', 'Cat Medicines', 'Dog Medicines'] };
      } else {
        filter.category = category;
      }
    }
    if (brand) filter.brand = brand;
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'popular') sortOption = { numReviews: -1 };

    const products = await Product.find(filter).sort(sortOption);

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

// POST /api/products — Create a new product (Admin)
export async function POST(request) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ message: 'Admin login required' }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    const newProduct = new Product(body);
    const savedProduct = await newProduct.save();

    if (savedProduct.isActive) notifySearchEngines([`/products/${savedProduct.slug}`, categoryUrl(savedProduct.category)]);
    return NextResponse.json(savedProduct, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}