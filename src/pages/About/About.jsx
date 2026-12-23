// import React from "react";
// import { Link } from "react-router-dom";
// import {
//   Heart,
//   Award,
//   Globe,
//   Users,
//   ArrowRight,
//   ShieldCheck,
//   Sparkles,
//   Truck,
// } from "lucide-react";

// function About() {
//   return (
//     <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200 transition-colors pb-16">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
//         {/* Our Story Grid */}
//         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
//           <div className="lg:col-span-6 space-y-4">
//             <span className="text-xs font-black text-[#2563eb] uppercase tracking-wider">
//               OUR MISSION
//             </span>
//             <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
//               Bringing Quality & Modern Design to Every Home
//             </h2>
//             <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
//               At ILumaaStudio, we believe online shopping should be seamless,
//               enjoyable, and trusted. From handpicked electronics to stylish
//               lifestyle products, we curate items that combine functionality
//               with modern aesthetic standards.
//             </p>
//             <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
//               Every product on our platform undergoes rigorous quality
//               verification, ensuring you receive genuine items delivered quickly
//               and securely right to your doorstep.
//             </p>

//             <div className="pt-2">
//               <Link
//                 to="/products"
//                 className="bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-6 py-3 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors shadow-md shadow-blue-500/20"
//               >
//                 <span>Explore Catalog</span>
//                 <ArrowRight size={14} />
//               </Link>
//             </div>
//           </div>

//           <div className="lg:col-span-6">
//             <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 aspect-[4/3]">
//               <img
//                 src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop"
//                 alt="ILumaaStudio Team"
//                 className="w-full h-full object-cover"
//               />
//             </div>
//           </div>
//         </div>

//         {/* Statistics Grid */}
//         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//           {[
//             {
//               number: "500+",
//               label: "Verified Brands",
//               icon: <Users size={24} className="text-[#2563eb]" />,
//             },
//             {
//               number: "10,000+",
//               label: "Curated Products",
//               icon: <Award size={24} className="text-[#2563eb]" />,
//             },
//             {
//               number: "50+",
//               label: "Cities Delivered",
//               icon: <Globe size={24} className="text-[#2563eb]" />,
//             },
//             {
//               number: "99.4%",
//               label: "Customer Satisfaction",
//               icon: <Heart size={24} className="text-[#2563eb]" />,
//             },
//           ].map((item, idx) => (
//             <div
//               key={idx}
//               className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-6 text-center space-y-2 shadow-2xs"
//             >
//               <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-slate-800 flex items-center justify-center mx-auto">
//                 {item.icon}
//               </div>
//               <h3 className="text-3xl font-black text-slate-900 dark:text-white">
//                 {item.number}
//               </h3>
//               <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
//                 {item.label}
//               </p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default About;

import React from "react";
import {
  Store,
  Users,
  ShoppingBag,
  Globe,
  ShieldCheck,
  Truck,
  Headphones,
  TrendingUp,
  CheckCircle,
  Target,
  Rocket,
  Heart,
} from "lucide-react";

function About() {
  const features = [
    {
      icon: Store,
      title: "White-Label Solution",
      description:
        "Launch your own branded marketplace with a fully customizable storefront and complete control over your business identity.",
    },
    {
      icon: Users,
      title: "Multi-Vendor Marketplace",
      description:
        "Bring multiple sellers together on one platform and manage vendors, products, orders, and commissions seamlessly.",
    },
    {
      icon: ShoppingBag,
      title: "Seamless Shopping",
      description:
        "Deliver a smooth shopping experience with intuitive navigation, secure checkout, and easy order tracking.",
    },
    {
      icon: ShieldCheck,
      title: "Secure & Reliable",
      description:
        "Keep transactions and customer information protected with secure payment integrations and reliable technology.",
    },
    {
      icon: TrendingUp,
      title: "Business Growth",
      description:
        "Power your business with scalable tools, analytics, and flexible marketplace management capabilities.",
    },
    {
      icon: Headphones,
      title: "Dedicated Support",
      description:
        "Get the assistance you need to manage your marketplace and provide a great experience to your customers.",
    },
  ];

  const stats = [
    { value: "100%", label: "Brand Ownership" },
    { value: "24/7", label: "Platform Availability" },
    { value: "∞", label: "Growth Possibilities" },
    { value: "All-in-One", label: "Marketplace Solution" },
  ];

  return (
    <div className="bg-white text-gray-800">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <span className="inline-block bg-white/15 px-5 py-2 rounded-full text-sm mb-6">
            About Our Platform
          </span>

          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Empowering Businesses,
            <br />
            Connecting Marketplaces
          </h1>

          <p className="max-w-3xl mx-auto text-lg md:text-xl text-indigo-100 leading-relaxed">
            We provide a powerful white-label multi-vendor eCommerce solution
            that helps businesses build, manage, and grow their own online
            marketplaces under their unique brand identity.
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14 items-center">
          <div>
            <span className="text-indigo-600 font-semibold uppercase tracking-wider text-sm">
              Who We Are
            </span>

            <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-6">
              Your Complete Multi-Vendor eCommerce Solution
            </h2>

            <p className="text-gray-600 leading-8 mb-5">
              Our platform is designed to simplify online marketplace management
              by bringing vendors, customers, products, and business operations
              together in one powerful ecosystem.
            </p>

            <p className="text-gray-600 leading-8 mb-7">
              Whether you are a startup, entrepreneur, retailer, or established
              business, our white-label solution gives you the flexibility to
              create your own eCommerce marketplace without building everything
              from scratch.
            </p>

            <div className="space-y-4">
              {[
                "Your own brand and marketplace identity",
                "Centralized vendor and product management",
                "Flexible commissions and order management",
                "Scalable technology for business growth",
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <CheckCircle className="text-green-500 shrink-0" size={21} />
                  <span className="text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-50 rounded-3xl p-8 md:p-12">
            <div className="grid grid-cols-2 gap-5">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-2xl shadow-sm text-center"
                >
                  <h3 className="text-2xl md:text-3xl font-bold text-indigo-700 mb-2">
                    {stat.value}
                  </h3>
                  <p className="text-gray-500 text-sm">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="bg-white p-9 rounded-2xl shadow-sm border border-gray-100">
            <div className="bg-indigo-100 w-14 h-14 flex items-center justify-center rounded-xl mb-6">
              <Target className="text-indigo-700" size={28} />
            </div>
            <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
            <p className="text-gray-600 leading-8">
              To make eCommerce accessible and manageable for businesses of
              every size by providing innovative, flexible, and reliable
              marketplace technology.
            </p>
          </div>

          <div className="bg-white p-9 rounded-2xl shadow-sm border border-gray-100">
            <div className="bg-purple-100 w-14 h-14 flex items-center justify-center rounded-xl mb-6">
              <Rocket className="text-purple-700" size={28} />
            </div>
            <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
            <p className="text-gray-600 leading-8">
              To become a trusted technology partner for businesses worldwide,
              enabling entrepreneurs to build successful and scalable digital
              marketplaces.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-indigo-600 font-semibold uppercase text-sm tracking-wider">
              What We Offer
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-3 mb-4">
              Everything You Need to Build Your Marketplace
            </h2>
            <p className="text-gray-500 leading-7">
              Powerful features designed to simplify operations and create
              better experiences for sellers and customers.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={index}
                  className="p-8 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:shadow-xl transition duration-300"
                >
                  <div className="bg-indigo-50 w-14 h-14 flex items-center justify-center rounded-xl mb-6">
                    <Icon className="text-indigo-700" size={27} />
                  </div>

                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>

                  <p className="text-gray-500 leading-7">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-indigo-700 text-white py-20 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Heart className="mx-auto mb-6 text-pink-300" size={42} />

          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Build Your Brand. Grow Your Business.
          </h2>

          <p className="text-indigo-100 text-lg leading-8 max-w-3xl mx-auto">
            Your marketplace deserves more than just an online store. It
            deserves a complete digital ecosystem where vendors can grow,
            customers can discover, and businesses can succeed.
          </p>

          <div className="mt-9">
            <button className="bg-white text-indigo-700 px-8 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition">
              Start Your Marketplace
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
