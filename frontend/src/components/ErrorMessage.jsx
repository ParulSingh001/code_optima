import React from 'react'

export default function ErrorMessage({ message }) {
  return (
    <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-600 rounded">
      <p className="text-red-700 font-semibold">{message}</p>
    </div>
  )
}
