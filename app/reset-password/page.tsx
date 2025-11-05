import ResetPassword from '@/components/resetpassword/ResetPassword'
import React, { Suspense } from 'react'

function page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ResetPassword/>
    </Suspense>
  )
}

export default page