import { useRef, useState } from 'react';
import { Menu } from '@headlessui/react';

export default function CancelSubscription() {
    const selectedCategoryRef = useRef('Tell us here!');
    const [feedback, setFeedback] = useState('');
    const [showCustomOption, setShowCustomOption] = useState(false);

    const handleCustomOptionChange = (event) => {
        setFeedback(event.target.value);
    };

    return (
        <>
            {/* Existing code */}
            <div className='w-1/5'>
                <Menu
                    as="div"
                    className="relative rounded text-left "
                >
                    {/* Existing code */}
                    <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-left divide-y divide-neutral-700 rounded-lg bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                        {/* Existing code */}
                        <Menu.Item>
                            {({ active }) => (
                                <button
                                    type="button"
                                    className={`${active ? '' : ''
                                        } group flex w-full text-left items-center bg-neutral-800 px-4 py-2 text-sm text-white hover:bg-neutral-900`}
                                    onClick={() => {
                                        selectedCategoryRef.current = 'Test';
                                    }}
                                >
                                    Wasn&apos;t using CTFGuide enough/anymore.
                                </button>
                            )}
                        </Menu.Item>
                        <Menu.Item>
                            {({ active }) => (
                                <button
                                    type="button"
                                    className={`${active ? '' : ''
                                        } group flex w-full text-left items-center bg-neutral-800 px-4 py-2 text-sm text-white hover:bg-neutral-900`}
                                    onClick={() => {
                                        selectedCategoryRef.current = 'Test';
                                    }}
                                >
                                    Not Enough Features
                                </button>
                            )}
                        </Menu.Item>
                        {/* New menu item */}
                        <Menu.Item>
                            {({ active }) => (
                                <button
                                    type="button"
                                    className={`${active ? '' : ''
                                        } group flex w-full text-left items-center bg-neutral-800 px-4 py-2 text-sm text-white hover:bg-neutral-900`}
                                    onClick={() => {
                                        selectedCategoryRef.current = 'custom';
                                        setShowCustomOption(true);
                                    }}
                                >
                                    Custom
                                </button>
                            )}
                        </Menu.Item>
                    </Menu.Items>
                </Menu>
            </div>
            {/* Conditionally render the text input box */}
            {showCustomOption && (
                <div>
                    <label htmlFor="cancel-feedback-input" className="sr-only">
                        Cancellation feedback
                    </label>
                    <input
                        id="cancel-feedback-input"
                        type="text"
                        value={feedback}
                        onChange={handleCustomOptionChange}
                    />
                </div>
            )}
        </>
    );
}
