import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../app/features/authSlice'

const Navbar = () => {

    const {user} = useSelector(state => state.auth)
    const dispatch = useDispatch()
    
    const navigate = useNavigate()

    const logoutUser = () => {
        navigate('/')
        dispatch(logout())
    }

  return (
    <div className='shadow bg-white'>
      <nav className='flex items-center justify-between max-w-7xl mx-auto py-4 px-4 text-slate-800 transition-all'>
        <Link to='/app'>
            <img src='/logo.svg' alt="logo" className="h-11 w-auto" />
        </Link>
        <div className='flex items-center gap-4'>
            <p className='max-sm:hidden'>Hi, {user?.name}</p>
            <button onClick={logoutUser} className='bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 px-4 py-2 rounded-lg text-sm font-medium transition-all'>Logout</button>
        </div>
      </nav>
    </div>
  )
}

export default Navbar