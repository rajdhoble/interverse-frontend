"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, Variants } from 'framer-motion';
import { Briefcase, MapPin, Sparkles, ArrowRight, Activity, Users, ChevronRight } from 'lucide-react';
import api from '@/lib/api';

type Internship = {
  _id: string;
  title: string;
  company: string;
  location: string;
  description: string;
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Home() {
  const [internships, setInternships] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);

  useEffect(() => {
    const fetchInternships = async () => {
      try {
        const res = await api.get('/internships');
        setInternships(res.data);
      } catch (err) {
        console.error('Error fetching internships', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInternships();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-4rem)]">
        <div className="relative">
          <div className="absolute inset-0 rounded-full blur-xl bg-indigo-500/30 dark:bg-indigo-400/20 animate-pulse"></div>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600 dark:border-indigo-400 relative z-10"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden selection:bg-indigo-500/30">
      {/* Enhanced Aesthetic Background */}
      <div className="absolute inset-0 -z-10 h-[100vh] w-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=2564"
          alt="Abstract Background"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.15] mix-blend-multiply dark:mix-blend-lighten dark:opacity-[0.1]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-50/80 to-gray-50 dark:via-gray-950/80 dark:to-gray-950"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-32">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          data-tour="home-hero"
          className="text-center max-w-4xl mx-auto"
        >
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium text-sm mb-8 border border-indigo-100 dark:border-indigo-800/50"
          >
            <Sparkles className="w-4 h-4" />
            <span>Empowering Your Career Journey</span>
          </motion.div>
          
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl lg:text-8xl mb-6 text-gray-900 dark:text-white">
            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">Dream</span> Internship
          </h1>
          
          <p className="mt-6 text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Browse through hundreds of available opportunities, connect with top companies, and kickstart your career with the perfect role tailored for you.
          </p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="#opportunities" className="group inline-flex items-center justify-center gap-2 px-8 py-4 text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-full shadow-lg hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-300">
              Browse Opportunities
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Stats Section with mild parallax effect */}
        <motion.div 
          style={{ y }}
          data-tour="home-stats"
          className="mt-24 grid grid-cols-2 gap-8 md:grid-cols-4 pt-10 border-t border-gray-100 dark:border-gray-800"
        >
          {[
            { label: 'Active Roles', value: internships.length.toString(), icon: Briefcase },
            { label: 'Top Companies', value: '50+', icon: Activity },
            { label: 'Placements', value: '1K+', icon: Users },
            { label: 'Success Rate', value: '98%', icon: Sparkles }
          ].map((stat, i) => (
            <div key={i} className="text-center group">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                <stat.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
              <p className="mt-1 text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </motion.div>

        <div id="opportunities" data-tour="opportunities" className="mt-32">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Latest Opportunities</h2>
            <div className="h-px bg-gray-200 dark:bg-gray-800 flex-1 ml-8 hidden sm:block"></div>
          </div>

          {internships.length === 0 ? (
            <div className="text-center py-20 px-6 rounded-3xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800">
              <Sparkles className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No active internships</h3>
              <p className="text-gray-500 dark:text-gray-400">Check back later for new opportunities added by our partners.</p>
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              {internships.map((internship) => (
                <motion.div 
                  key={internship._id} 
                  variants={itemVariants}
                  whileHover={{ y: -8, transition: { duration: 0.2 } }}
                  data-tour="internship-card"
                  className="group relative flex flex-col bg-white dark:bg-gray-900 rounded-3xl shadow-sm hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 border border-gray-100 dark:border-gray-800 overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent dark:from-indigo-900/10 dark:to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  <div className="p-8 flex-grow relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 uppercase">
                        {internship.company}
                      </div>
                      <div className="h-10 w-10 rounded-full bg-gray-50 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 text-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        {internship.company.charAt(0)}
                      </div>
                    </div>
                    
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {internship.title}
                    </h2>
                    
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-5 pb-5 border-b border-gray-100 dark:border-gray-800/60">
                      <MapPin className="h-4 w-4 mr-1.5 opacity-70" />
                      {internship.location}
                    </div>
                    
                    <p className="text-gray-600 dark:text-gray-400 line-clamp-3 text-sm leading-relaxed">
                      {internship.description}
                    </p>
                  </div>
                  
                  <div className="p-6 pt-0 mt-auto relative z-10">
                    <Link
                      href={`/internships/${internship._id}`}
                      className="flex items-center justify-between w-full px-5 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-sm font-semibold text-gray-900 dark:text-gray-100 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300"
                    >
                      <span>View Details</span>
                      <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
      
      {/* Footer abstract element */}
      <div className="absolute bottom-0 inset-x-0 h-96 -z-10 opacity-30 dark:opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/20 to-transparent blur-3xl rounded-t-[100%] transform-gpu"></div>
      </div>
    </div>
  );
}
