// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import { followUser, unfollowUser } from "./userApi";

// export const useFollow = (userId) => {
//   const queryClient = useQueryClient();

//   const mutation = useMutation({
//     mutationFn: async () => {
//       const current = queryClient.getQueryData(["profile", userId]);

//       const isFollowing = current?.isFollowing;

//       return isFollowing
//         ? unfollowUser(userId)
//         : followUser(userId);
//     },

//     onMutate: async () => {
//       await queryClient.cancelQueries(["profile", userId]);

//       const previous = queryClient.getQueryData(["profile", userId]);

//       queryClient.setQueryData(["profile", userId], (old) => {
//         if (!old) return old;

//         const isFollowing = old.isFollowing;

//         return {
//           ...old,
//           isFollowing: !isFollowing,
//           followersCount: isFollowing
//             ? old.followersCount - 1
//             : old.followersCount + 1,
//         };
//       });

//       return { previous };
//     },

//     onError: (err, _, context) => {
//       queryClient.setQueryData(["profile", userId], context?.previous);
//     },

//     onSettled: () => {
//       queryClient.invalidateQueries(["profile", userId]);
//     },
//   });

//   return mutation;
// };