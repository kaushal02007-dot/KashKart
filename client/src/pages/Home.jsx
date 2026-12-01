
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Mail,
  RotateCcw,
  ShieldCheck,
  Truck,
  Sparkles,
  Heart
} from 'lucide-react';

import useFetch from '../hooks/useFetch';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeleton';
import { ErrorState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { emailOk } from '../utils/format';

const Section = ({ title, link, children }) => (
  <section className="mt-16">
    <div className="mb-6 flex items-end justify-between">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#8BAE9B]">
          KashKart collection
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-[#35443D] md:text-3xl">
          {title}
        </h2>
      </div>

      {link && (
        <Link
          to={link}
          className="flex items-center gap-1 text-sm font-semibold text-[#648C78] transition hover:text-[#D79EAD]"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>

    {children}
  </section>
);

function Grid({ params }) {
  const { data, loading, error, reload } = useFetch('/products', params);

  if (loading) return <ProductGridSkeleton n={4} />;

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {data.products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  );
}

export default function Home() {
  const { data: cats } = useFetch('/categories');
  const toast = useToast();

  const [email, setEmail] = useState('');

  const subscribe = (e) => {
    e.preventDefault();

    if (!emailOk(email)) {
      return toast.error('Please enter a valid email address');
    }

    toast.success('Subscribed! Watch your inbox for offers.');
    setEmail('');
  };

  return (
    <div className="pb-10">

      {/* HERO SECTION */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-[#E5EEE8] bg-gradient-to-br from-[#DDEFE5] via-[#F9F5F3] to-[#F8E4E8] px-6 py-14 md:px-14 md:py-20">

        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/4 h-64 w-64 rounded-full bg-[#E7C4CF]/40 blur-3xl" />

        <div className="relative z-10 max-w-2xl">

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wide text-[#668A75] shadow-sm">
            <Sparkles className="h-4 w-4" />
            LITTLE THINGS, LOVELY FINDS
          </div>

          <h1 className="max-w-xl text-4xl font-extrabold leading-[1.15] tracking-tight text-[#35443D] md:text-6xl">
            Find your next
            <span className="block text-[#C78699]">
              favourite thing.
            </span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-[#423e33] md:text-base">
            From everyday essentials to little luxuries,
            discover things you'll love, all in one happy place.
            Shopping made simple, just for you.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">

            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-[#648C78] px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#648C78]/20 transition hover:-translate-y-1 hover:bg-[#527C68]"
            >
              Explore collection
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/products?sort=popular"
              className="inline-flex items-center rounded-full border border-[#D9C7C9] bg-white/70 px-7 py-3.5 text-sm font-semibold text-[#65545A] transition hover:bg-white"
            >
              Shop trending
            </Link>

          </div>

          <div className="mt-9 flex items-center gap-2 text-xs font-medium text-[#423e33]">
            <Heart className="h-4 w-4 fill-[#D99EAD] text-[#D99EAD]" />
            A little joy in every order
          </div>

        </div>

        <div className="pointer-events-none absolute bottom-8 right-10 hidden text-8xl text-white/60 lg:block">
          ✿
        </div>

      </section>


      {/* BENEFITS */}
      <div className="mt-7 grid gap-4 sm:grid-cols-3">

        {[
          [Truck, 'Free shipping', 'On orders above ₹999'],
          [RotateCcw, 'Easy returns', '7-day hassle-free returns'],
          [ShieldCheck, 'Secure checkout', 'Protected orders and data']
        ].map(([Icon, title, description]) => (

          <div
            key={title}
            className="flex items-center gap-4 rounded-2xl border border-[#E8EEE9] bg-white p-5 transition hover:-translate-y-1 hover:shadow-md hover:shadow-[#DDEFE5]/50"
          >
            <div className="rounded-2xl bg-[#EAF4ED] p-3">
              <Icon className="h-5 w-5 text-[#648C78]" />
            </div>

            <div>
              <p className="text-sm font-bold text-[#35443D]">
                {title}
              </p>
              <p className="mt-1 text-xs text-[#89958D]">
                {description}
              </p>
            </div>

          </div>

        ))}

      </div>


      {/* CATEGORIES */}
      <Section title="Shop by category">

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">

          {(cats || []).map((category, index) => (

            <Link
              key={category._id}
              to={`/products?category=${category._id}`}
              className="group overflow-hidden rounded-2xl border border-[#EAEFEA] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#DDEFE5]/50"
            >

              <div className="aspect-[4/3] overflow-hidden bg-[#F5F7F4]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>

              <div className="p-3 text-center">
                <p className="text-sm font-semibold text-[#46564C] transition group-hover:text-[#C78699]">
                  {category.name}
                </p>
              </div>

            </Link>

          ))}

        </div>

      </Section>


      {/* FEATURED PRODUCTS */}
      <Section title="Handpicked for you" link="/products">

        <Grid params={{ featured: 'true', limit: 8 }} />

      </Section>


      {/* TRENDING PRODUCTS */}
      <Section title="Trending right now" link="/products?sort=popular">

        <Grid params={{ sort: 'popular', limit: 4 }} />

      </Section>


      {/* NEWSLETTER */}
      <section className="relative mt-20 overflow-hidden rounded-[28px] border border-[#F0E1E4] bg-gradient-to-br from-[#F9E9EC] via-[#FDF5F4] to-[#E5F1E8] px-6 py-12 text-center md:py-16">

        <div className="pointer-events-none absolute -left-12 -top-16 h-48 w-48 rounded-full bg-white/50 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-xl">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
            <Mail className="h-6 w-6 text-[#C78699]" />
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#B77F91]">
            A little something for you
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-[#35443D] md:text-3xl">
            Good things come to your inbox.
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#78877D]">
            Get 10% off your first order. Subscribe for lovely finds,
            new arrivals and special offers.
          </p>

          <form
            onSubmit={subscribe}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >

            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Enter your email address"
              className="min-w-0 flex-1 rounded-full border border-[#E7D9DC] bg-white px-5 py-3.5 text-sm text-[#35443D] outline-none transition placeholder:text-[#A6A6A6] focus:border-[#C78699] focus:ring-2 focus:ring-[#F8E4E8]"
              aria-label="Email address"
            />

            <button
              type="submit"
              className="rounded-full bg-[#648C78] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#527C68]"
            >
              Subscribe
            </button>

          </form>

          <p className="mt-4 text-xs text-[#9A9290]">
            Made with love ♡ No spam, just lovely things.
          </p>

        </div>

      </section>

    </div>
  );
}
