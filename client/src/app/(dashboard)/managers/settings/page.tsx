import ProfileDetails from './_components/ProfileDetails';

export default function page() {
    return (
        <div className='flex justify-center'>
            <div className="w-full">
                <div className='mb-2'>
                    <div className='text-xl font-semibold'>Manager Profile</div>
                </div>
                <ProfileDetails />
            </div>
        </div>
    )
}
