import ProfileDetails from './_components/ProfileDetails';

export default function page() {
    return (
        <div className='flex justify-center'>
            <div className="w-full">
                <div className='mb-5'>
                    <div className='text-3xl font-bold tracking-tight'>Manager Profile</div>
                </div>
                <ProfileDetails />
            </div>
        </div>
    )
}
