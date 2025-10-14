import { ArrowDownIcon, ArrowUpIcon, BookOpenText, GroupIcon, User, UserRoundPen, Users, UserStar } from 'lucide-react'
import React from 'react'
import Badge from '../ui/badge/Badge'

function CardDetails() {
  return (
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 md:gap-6">
      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-gray-200 bg-green-100 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl dark:bg-gray-800">
          <UserRoundPen className="text-gray-800 dark:text-white/90" />
        </div>

        <div className="flex items-end justify-between mt-5">
          {/* <div> */}
            <span className=" text-gray-500 dark:text-gray-400 text-2xl">
            Cashier
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              82
            </h4>
          {/* </div> */}
          {/* <Badge color="success">
            <ArrowUpIcon />
            11.01%
          </Badge> */}
        </div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-blue-100 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl dark:bg-gray-800">
          <UserStar className="text-gray-800 size-6 dark:text-white/90" />
        
        </div>

        <div className="flex items-end justify-between mt-5">
          {/* <div> */}
            <span className="text-2xl text-gray-500 dark:text-gray-400">
           Parents
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              3
            </h4>
          {/* </div> */}
          {/* <Badge color="success">
            <ArrowUpIcon />
            11.01%
          </Badge> */}
        </div>
      </div>
      <div className="rounded-2xl border border-gray-200 bg-teal-100 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl dark:bg-gray-800">
          <Users className="text-gray-800 size-6 dark:text-white/90" />
         
        </div>

        <div className="flex items-end justify-between mt-5">
          {/* <div> */}
            <span className="text-2xl text-gray-500 dark:text-gray-400">
              Students
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              78
            </h4>
          {/* </div> */}
          {/* <Badge color="success">
            <ArrowUpIcon />
            11.01%
          </Badge> */}
        </div>
      </div>
      {/* <!-- Metric Item End --> */}

      {/* <!-- Metric Item Start --> */}
      <div className="rounded-2xl border border-gray-200 bg-yellow-100 p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-white rounded-xl dark:bg-gray-800">
          <BookOpenText className="text-gray-800 dark:text-white/90" />
    
        
        </div>
        <div className="flex items-end justify-between mt-5">
          {/* <div> */}
            <span className="text-2xl text-gray-500 dark:text-gray-400">
              Class
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              5
            </h4>
          {/* </div> */}

          {/* <Badge color="error">
            <ArrowDownIcon className="text-error-500" />
            9.05%
          </Badge> */}
        </div>
      </div>
      {/* <!-- Metric Item End --> */}
    </div>
  )
}

export default CardDetails
