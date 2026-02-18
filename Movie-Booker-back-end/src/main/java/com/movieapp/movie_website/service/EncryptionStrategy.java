package com.movieapp.movie_website.service;

public interface EncryptionStrategy {
    String encrypt(String data);
    String decrypt(String data);
}