'use client'
import React, { useEffect, useState } from 'react'

const INITIAL_TIME = { days: 3, hours: 18, mins: 45, secs: 22 }

const CountdownTimer = ({ initial = INITIAL_TIME }) => {
    const [timeLeft, setTimeLeft] = useState(initial)

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 }
                if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 }
                if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 }
                if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, mins: 59, secs: 59 }
                return initial
            })
        }, 1000)
        return () => clearInterval(timer)
    }, [initial])

    const units = [
        { label: 'Days', value: timeLeft.days },
        { label: 'Hours', value: timeLeft.hours },
        { label: 'Mins', value: timeLeft.mins },
        { label: 'Secs', value: timeLeft.secs },
    ]

    return (
        <div className='flex items-center gap-2.5'>
            {units.map((unit) => (
                <div key={unit.label} className='bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-3.5 py-2 text-center min-w-[58px]'>
                    <p className='text-lg sm:text-xl font-bold leading-none'>{String(unit.value).padStart(2, '0')}</p>
                    <p className='text-[10px] text-indigo-200 mt-1'>{unit.label}</p>
                </div>
            ))}
        </div>
    )
}

export default CountdownTimer
