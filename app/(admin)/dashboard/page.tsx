import React from 'react';

function Page() {
  return (
    <div className="flex gap-9 justify-center mt-10">
      {/* Student Card */}
      <div className="flex flex-col items-center justify-center w-40 h-40 bg-blue-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-all">
        <h2 className="text-xl font-semibold mb-2">Students</h2>
        <p className="text-3xl font-bold">120</p>
      </div>

      {/* Parents Card */}
      <div className="flex flex-col items-center justify-center w-40 h-40 bg-green-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-all">
        <h2 className="text-xl font-semibold mb-2">Parents</h2>
        <p className="text-3xl font-bold">80</p>
      </div>

      {/* Class Card */}
      <div className="flex flex-col items-center justify-center w-40 h-40 bg-purple-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-all">
        <h2 className="text-xl font-semibold mb-2">Class</h2>
        <p className="text-3xl font-bold">10</p>
      </div>
    </div>
  );
}

export default Page;
