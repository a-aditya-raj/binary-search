import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  CodeBracketIcon,
  TrophyIcon,
  UsersIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";

const Home: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      name: "Coding Problems",
      description:
        "Solve algorithm and data structure problems with instant feedback",
      icon: CodeBracketIcon,
      href: "/problems",
    },
    {
      name: "Contests",
      description: "Compete with friends in real-time coding competitions",
      icon: TrophyIcon,
      href: "/contests",
    },
    {
      name: "Collaborative Coding",
      description: "Work together with friends to solve challenging problems",
      icon: UsersIcon,
      href: user ? "/dashboard" : "/register",
    },
    {
      name: "Progress Tracking",
      description: "Track your coding journey with detailed analytics",
      icon: ChartBarIcon,
      href: user ? "/profile" : "/register",
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero section */}
      <div className="relative bg-gradient-to-r from-purple-600 to-indigo-600">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 mix-blend-multiply" />
        </div>
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:py-32 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Code. Compete. Collaborate.
          </h1>
          <p className="mt-6 max-w-3xl text-xl text-purple-100">
            Practice coding problems, compete in contests, and collaborate with
            friends. Inspired by the beloved BinarySearch platform, reimagined
            for today's developers.
          </p>
          <div className="mt-10 flex space-x-4">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-purple-600 bg-white hover:bg-purple-50"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-purple-600 bg-white hover:bg-purple-50"
                >
                  Get Started
                </Link>
                <Link
                  to="/problems"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-purple-600 bg-opacity-60 hover:bg-opacity-70"
                >
                  Browse Problems
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:text-center">
            <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase">
              Features
            </h2>
            <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Everything you need to improve your coding skills
            </p>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
              Our platform provides all the tools you need to practice, learn,
              and compete in coding challenges.
            </p>
          </div>

          <div className="mt-16">
            <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
              {features.map((feature) => (
                <div key={feature.name}>
                  <dt>
                    <div className="flex items-center">
                      <div className="flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white">
                        <feature.icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <p className="ml-4 text-lg leading-6 font-medium text-gray-900">
                        {feature.name}
                      </p>
                    </div>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    {feature.description}
                  </dd>
                  <dd className="mt-4 ml-16">
                    <Link
                      to={feature.href}
                      className="text-indigo-600 hover:text-indigo-500 font-medium"
                    >
                      Learn more →
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* CTA section */}
      <div className="bg-indigo-700">
        <div className="max-w-2xl mx-auto text-center py-16 px-4 sm:py-20 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            <span className="block">Ready to start coding?</span>
            <span className="block">Join thousands of developers today.</span>
          </h2>
          <p className="mt-4 text-lg leading-6 text-indigo-200">
            Create an account and start solving problems, or jump right into our
            free problem set.
          </p>
          <div className="mt-8 flex justify-center space-x-4">
            {!user && (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-indigo-600 bg-white hover:bg-indigo-50"
                >
                  Sign up for free
                </Link>
                <Link
                  to="/problems"
                  className="inline-flex items-center justify-center px-5 py-3 border border-white text-base font-medium rounded-md text-white hover:bg-indigo-600"
                >
                  Try problems
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
