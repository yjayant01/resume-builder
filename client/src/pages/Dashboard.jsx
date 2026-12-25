import { FilePenLineIcon, LoaderCircleIcon, PencilIcon, PlusIcon, TrashIcon, UploadCloud, UploadCloudIcon, XIcon } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { dummyResumeData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import api from '../configs/api'
import toast from 'react-hot-toast'
import pdfToText from 'react-pdftotext'

const Dashboard = () => {

  const {user, token} = useSelector(state => state.auth)
   
  const colors = ["#9333ea", "#2563eb", "#16a34a", "#eab308", "#dc2626", "#db2777", "#f97316", "#14b8a6"]
  const [allResumes, setAllResumes] = useState([])
  const [showCreateResume, setShowCreateResume] = useState(false)
  const [showUploadResume, setShowUploadResume] = useState(false)
   const [title, setTitle] = useState('')
   const [resume, setResume] = useState(null)
   const [editResumeId, setEditResumeId] = useState('')

   const [isLoading, setIsLoading] = useState(false)

   const navigate = useNavigate()

  const loadAllResume = async () => {
    try {
            const { data } = await api.get('/api/users/resumes', {headers: { Authorization: token }})
            setAllResumes(data.resumes)
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message)
        }
  }

  const createResume = async (e) => {
    try {
            e.preventDefault()
            const { data } = await api.post('/api/resumes/create', {title}, {headers: { Authorization: token }})
            setAllResumes([...allResumes, data.resume])
            setTitle('')
            setShowCreateResume(false)
            navigate(`/app/builder/${data.resume._id}`)
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message)
        }
  }

  const uploadResume = async (event) => {
    event.preventDefault()
        setIsLoading(true)
        try {
            const resumeText = await pdfToText(resume)
            const { data } = await api.post('/api/ai/upload-resume', {title, resumeText}, {headers: { Authorization: token }})
            setTitle('')
            setResume(null)
            setShowUploadResume(false)
            navigate(`/app/builder/${data.resumeId}`)
        } catch (error) {
            toast.error(error?.response?.data?.message || error.message)
        }
        setIsLoading(false)
  }

  const editTitle = async (event) => {
    try {
      event.preventDefault()
      const {data} = await api.put('/api/resumes/update', {resumeId: editResumeId, resumeData: { title }}, {headers: { Authorization: token }})
      setAllResumes(allResumes.map(resume => resume._id === editResumeId ? { ...resume, title } : resume))
      setTitle('')
      setEditResumeId('')
      toast.success(data.message)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }

  }

  const deleteResume = async (resumeId) => {
    try {
      const confirm = window.confirm('Are you sure you want to delete this resume?')
      if(confirm){
        const {data} = await api.delete(`/api/resumes/delete/${resumeId}`, {headers: { Authorization: token }})
        setAllResumes(allResumes.filter(resume => resume._id !== resumeId))
        toast.success(data.message)
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }

  }

  useEffect(() => {
    loadAllResume()
  }, [])


  return (
    <div>
      <div className='max-h-7xl mx-auto py-4 px-8'>
        <p className='text-2xl font-medium mb-6 bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text'>Welcome to the Dashboard</p>

        <div className='flex gap-4'>
          <button onClick={() => setShowCreateResume(true)} className='group flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2 hover:bg-slate-50 transition-all duration-300'>
            <PlusIcon className='size-11 transition-all duration-300 p-2.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full' />
            <p className='text-sm group-hover:text-indigo-500 transition-all duration-300'>Create Resume </p>
          </button>
          <button onClick={() => setShowUploadResume(true)} className='group flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2 hover:bg-slate-50 transition-all duration-300'>
            <UploadCloudIcon className='size-11 transition-all duration-300 p-2.5 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full' />
            <p className='text-sm group-hover:text-indigo-500 transition-all duration-300'>Upload Existing Resume </p>
          </button>
        </div>

        <hr className='border-slate-300 my-6 sm:w-[386px]' />

        <div className='grid grid-cols-2 sm:flex flex-wrap gap-4'>
          {allResumes.map((resume, index) => {
            const baseColor = colors[index % colors.length];
            return (
              <button key={index} onClick={()=> navigate(`/app/builder/${resume._id}`)} className='relative w-full sm:max-w-36 h-48 flex flex-col items-center justify-center rounded-lg gap-2 border group hover:shadow transition-all duration-300 cursor-pointer' style={{ background: `linear-gradient(135deg, ${baseColor} 10, ${baseColor} 40)`,borderColor: baseColor + "40" }}>

                <FilePenLineIcon className='size-7 group-hover:scale-185 transition-all' style={{ color: baseColor }} />
                <p className='text-sm group-hover:scale-105 transition-all px-2 text-center' style={{ color: baseColor }}>{resume.title}</p>
                <p className='absolute bottom-1 text-[11px] text-slate-600 group-hover:text-slate-800 transition-all duration-300 px-2 text-center' style={{ color: baseColor + "90" }}>
                  Updated on {new Date(resume.updatedAt).toLocaleDateString()}
                </p>
                <div onClick={e=> e.stopPropagation()} className='absolute top-1 right-1 group-hover:flex items-center hidden'>
                  <TrashIcon onClick={() => deleteResume(resume._id)} className='size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors'/>
                  <PencilIcon onClick={() => {setEditResumeId(resume._id); setTitle(resume.title)}} className='size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors'/>

                </div>

              </button>
            )
          })}

            
        </div>
          
          {showCreateResume && (
            <form onSubmit={createResume} onClick={()=>setShowCreateResume(false)} className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50'>
              <div onClick={(e) => e.stopPropagation()} className='relative bg-white rounded-lg p-6 w-full max-w-sm flex flex-col gap-4'>
                <h2 className='text-xl font-bold mb-4'>Create a Resume</h2>
                <input onChange={(e) => setTitle(e.target.value)} value={title} type="text" placeholder='Enter Resume Title' className='border border-slate-300 rounded-lg px-4 py-2 w-full' required/>

                <button className='w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors'>Create Resume</button>
                <XIcon className='absolute top-2 right-2 size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors cursor-pointer' onClick={() => { setShowCreateResume(false); setTitle('') }} />
              </div>
  
            </form>

          )
        }

        {showUploadResume && (
          <form onSubmit={uploadResume} onClick={()=>setShowUploadResume(false)} className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50'>
              <div onClick={(e) => e.stopPropagation()} className='relative bg-white rounded-lg p-6 w-full max-w-sm flex flex-col gap-4'>
                <h2 className='text-xl font-bold mb-4'>Upload Resume</h2>
                <input onChange={(e) => setTitle(e.target.value)} value={title} type="text" placeholder='Enter Resume Title' className='border border-slate-300 rounded-lg px-4 py-2 w-full' required/>
                <div>
                  <label htmlFor="resume-upload" className='block text-sm font-medium text-slate-700 mb-2'>
                    Choose a file
                    <div className='flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-4 cursor-pointer hover:bg-slate-50 transition-all duration-300'>
                      {resume ? (
                        <p className='text-sm text-slate-600'>{resume.name}</p>
                      ) : (
                        <>
                        <UploadCloud className='size-14 stroke-1' />
                        <p>Upload resume</p>
                        </>
                      )}

                    </div>
                  </label>
                  <input type="file" id='resume-upload' accept='.pdf' hidden onChange={(e) => setResume(e.target.files[0])}/>
                </div>

                <button disabled={isLoading} className='w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex items-center justify-center gap-2'>
                  {isLoading && <LoaderCircleIcon className='animate-spin size-4 text-white'/>}
                  {isLoading ? 'Uploading...' : 'Upload Resume'}
                </button>
                <XIcon className='absolute top-2 right-2 size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors cursor-pointer' onClick={() => { setShowUploadResume(false); setTitle('') }} />
              </div>
  
            </form>

                    )
                  }

        {editResumeId && (
            <form onSubmit={editTitle} onClick={()=>setEditResumeId('')} className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50'>
              <div onClick={(e) => e.stopPropagation()} className='relative bg-white rounded-lg p-6 w-full max-w-sm flex flex-col gap-4'>
                <h2 className='text-xl font-bold mb-4'>Edit Resume Title</h2>
                <input onChange={(e) => setTitle(e.target.value)} value={title} type="text" placeholder='Enter Resume Title' className='border border-slate-300 rounded-lg px-4 py-2 w-full' required/>

                <button className='w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors'>Update</button>
                <XIcon className='absolute top-2 right-2 size-7 p-1.5 hover:bg-white/50 rounded text-slate-700 transition-colors cursor-pointer' onClick={() => { setEditResumeId(''); setTitle('') }} />
              </div>
  
            </form>

          )
        }




      </div>
    </div>
  )
}

export default Dashboard
