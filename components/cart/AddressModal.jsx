'use client'
import { XIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import { addAddress } from "@/lib/features/address/addressSlice"

const AddressModal = ({ setShowAddressModal, onSaved }) => {
    const dispatch = useDispatch()

    const [address, setAddress] = useState({
        label: 'Home',
        name: '',
        email: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: 'India',
        phone: '',
        isDefault: true,
    })

    const handleAddressChange = (e) => {
        const { name, value, type, checked } = e.target
        setAddress({
            ...address,
            [name]: type === 'checkbox' ? checked : value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const newAddress = {
            ...address,
            id: `addr_${Date.now()}`,
        }
        dispatch(addAddress(newAddress))
        toast.success('Address saved!')
        if (onSaved) onSaved(newAddress)
        setShowAddressModal(false)
    }

    return (
        <form onSubmit={handleSubmit} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 flex flex-col gap-3.5 text-slate-700 w-full max-w-md relative">
                <button
                    type="button"
                    onClick={() => setShowAddressModal(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Close address modal"
                >
                    <XIcon size={22} />
                </button>
                <h2 className="text-2xl font-medium">Add Saved <span className="font-semibold text-orange-500">Address</span></h2>

                <div className="flex gap-2">
                    {['Home', 'Work', 'Other'].map((lbl) => (
                        <button
                            key={lbl}
                            type="button"
                            onClick={() => setAddress({ ...address, label: lbl })}
                            className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                                address.label === lbl
                                    ? 'bg-orange-500 text-white border-orange-500'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                            }`}
                        >
                            {lbl}
                        </button>
                    ))}
                </div>

                <input name="name" onChange={handleAddressChange} value={address.name} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="Full Name" required />
                <input name="email" onChange={handleAddressChange} value={address.email} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="email" placeholder="Email Address" required />
                <input name="street" onChange={handleAddressChange} value={address.street} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="House / Flat No., Street, Area" required />
                <div className="flex gap-3">
                    <input name="city" onChange={handleAddressChange} value={address.city} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="City" required />
                    <input name="state" onChange={handleAddressChange} value={address.state} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="State" required />
                </div>
                <div className="flex gap-3">
                    <input name="zip" onChange={handleAddressChange} value={address.zip} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="PIN Code" required />
                    <input name="country" onChange={handleAddressChange} value={address.country} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="text" placeholder="Country" required />
                </div>
                <input name="phone" onChange={handleAddressChange} value={address.phone} className="p-2.5 px-3.5 text-sm outline-none border border-slate-200 rounded-lg w-full focus:border-orange-500" type="tel" placeholder="Phone Number" required />

                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input type="checkbox" name="isDefault" checked={address.isDefault} onChange={handleAddressChange} className="accent-orange-500" />
                    Set as default delivery address
                </label>

                <button type="submit" className="bg-slate-800 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-slate-900 active:scale-95 transition-all cursor-pointer">
                    SAVE ADDRESS
                </button>
            </div>
        </form>
    )
}

export default AddressModal