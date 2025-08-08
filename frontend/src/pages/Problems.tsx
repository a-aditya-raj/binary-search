import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { Problem } from "../types";

const Problems: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([] as any);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.getProblems(1, 50);
        // backend returns { success, data: { problems, pagination } }
        if ((data as any)?.data?.problems) {
          setProblems((data as any).data.problems);
        } else if ((data as any)?.problems) {
          // fallback if ApiService was changed to unwrap
          setProblems((data as any).problems);
        }
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load problems");
      } finally {
        setLoading(false);
      }
    };
    fetchProblems();
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Problems</h1>
        </div>

        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <div className="overflow-hidden rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Difficulty
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Categories
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {problems.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/problems/${p._id}`}
                        className="text-indigo-600 hover:text-indigo-800 font-medium"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 capitalize text-sm text-gray-700">
                      {(p as any).difficulty}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {Array.isArray((p as any).categories)
                        ? (p as any).categories.join(", ")
                        : (p as any).categories}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Problems;
