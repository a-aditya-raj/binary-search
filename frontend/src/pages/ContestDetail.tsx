import React from "react";
import { useParams } from "react-router-dom";

const ContestDetail: React.FC = () => {
  const { id } = useParams();

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="border-4 border-dashed border-gray-200 rounded-lg h-96 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Contest Detail
            </h1>
            <p className="text-gray-600">Contest ID: {id}</p>
            <p className="text-gray-600 mt-2">
              Contest interface, leaderboard, and real-time features will be
              implemented here
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContestDetail;
