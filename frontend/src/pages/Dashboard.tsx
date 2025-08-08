import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  CodeBracketIcon,
  TrophyIcon,
  ChartBarIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const quickActions = [
    {
      name: "Solve Problems",
      description: "Practice coding problems",
      icon: CodeBracketIcon,
      href: "/problems",
      color: "bg-blue-500",
    },
    {
      name: "Join Contest",
      description: "Compete with others",
      icon: TrophyIcon,
      href: "/contests",
      color: "bg-yellow-500",
    },
    {
      name: "View Profile",
      description: "Check your progress",
      icon: ChartBarIcon,
      href: "/profile",
      color: "bg-green-500",
    },
    {
      name: "Find Friends",
      description: "Connect with others",
      icon: UserGroupIcon,
      href: "/friends",
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.profile.firstName || user?.username}!
          </h1>
          <p className="mt-2 text-gray-600">
            Ready to tackle some coding challenges today?
          </p>
        </div>

        {/* Quick Stats */}
        {user && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CodeBracketIcon className="h-8 w-8 text-blue-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">
                    Problems Solved
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {user.stats.problemsSolved}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrophyIcon className="h-8 w-8 text-yellow-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">
                    Contests Won
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {user.stats.contestsWon}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ChartBarIcon className="h-8 w-8 text-green-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">
                    Success Rate
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {user.stats.totalSubmissions > 0
                      ? Math.round(
                          (user.stats.successfulSubmissions /
                            user.stats.totalSubmissions) *
                            100
                        )
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">🔥</span>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">
                    Current Streak
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {user.stats.currentStreak}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action) => (
              <Link
                key={action.name}
                to={action.href}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-200 p-6 group"
              >
                <div className="flex items-center">
                  <div
                    className={`flex-shrink-0 p-3 rounded-lg ${action.color}`}
                  >
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900 group-hover:text-indigo-600">
                      {action.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Placeholder */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Recent Activity
            </h3>
          </div>
          <div className="p-6">
            <p className="text-gray-500 text-center py-8">
              Recent submissions and activity will be displayed here
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
